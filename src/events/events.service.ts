import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateEventDto } from './dto/create-event.dto';

export interface EventSession {
  id: number;
  eventId: number;
  title: string;
  speaker: string;
  startTime: string;
}

export interface CampusEvent {
  id: number;
  title: string;
  description: string;
  location: string;
  eventDate: string;
  category: string;
  isPublished: boolean;
}

@Injectable()
export class EventsService {
  private nextEventId = 4;

  private events: CampusEvent[] = [
    {
      id: 1,
      title: 'Intro to Cloud Computing',
      description: 'A beginner-friendly campus workshop.',
      location: 'Engineering Block, Room 2',
      eventDate: '2026-12-10T09:00:00.000Z',
      category: 'technology',
      isPublished: true,
    },
    {
      id: 2,
      title: 'Campus Hack Night',
      description: 'Overnight student coding and pitching session.',
      location: 'Innovation Hub',
      eventDate: '2026-12-18T17:00:00.000Z',
      category: 'technology',
      isPublished: true,
    },
    {
      id: 3,
      title: 'Spring Career Fair Draft',
      description: 'Draft schedule for upcoming employers.',
      location: 'Main Auditorium',
      eventDate: '2025-05-01T10:00:00.000Z',
      category: 'career',
      isPublished: false,
    },
  ];

  private sessions: EventSession[] = [
    {
      id: 101,
      eventId: 1,
      title: 'Cloud Fundamentals & Containers',
      speaker: 'Dr. Selamawit Bekele',
      startTime: '2026-12-10T09:30:00.000Z',
    },
    {
      id: 102,
      eventId: 1,
      title: 'Deploying REST APIs',
      speaker: 'Dawit Tadesse',
      startTime: '2026-12-10T11:00:00.000Z',
    },
  ];

  findAll(query: {
    category?: string;
    isPublished?: string;
    sortBy?: string;
    order?: 'asc' | 'desc';
    page?: number;
    limit?: number;
  }) {
    let result = [...this.events];

    if (query.category) {
      result = result.filter(
        (e) => e.category.toLowerCase() === query.category!.toLowerCase(),
      );
    }

    if (query.isPublished !== undefined) {
      const publishedBool = query.isPublished === 'true';
      result = result.filter((e) => e.isPublished === publishedBool);
    }

    if (query.sortBy) {
      const sortKey = query.sortBy as keyof CampusEvent;
      const dir = query.order === 'desc' ? -1 : 1;
      result.sort((a, b) => {
        const valA = String(a[sortKey] ?? '');
        const valB = String(b[sortKey] ?? '');
        return valA.localeCompare(valB) * dir;
      });
    }

    const total = result.length;
    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? query.limit : 10;
    const startIndex = (page - 1) * limit;
    const items = result.slice(startIndex, startIndex + limit);

    return {
      total,
      page,
      limit,
      data: items,
    };
  }

  findUpcoming() {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    return this.events.filter(
      (event) => new Date(event.eventDate).getTime() >= startOfToday.getTime(),
    );
  }

  findOne(id: number): CampusEvent {
    const event = this.events.find((e) => e.id === id);
    if (!event) {
      throw new NotFoundException(`Event with id ${id} not found`);
    }
    return event;
  }

  findSessions(id: number): EventSession[] {
    this.findOne(id);
    return this.sessions.filter((s) => s.eventId === id);
  }

  create(dto: CreateEventDto): CampusEvent {
    const created: CampusEvent = {
      id: this.nextEventId++,
      ...dto,
    };
    this.events.push(created);
    return created;
  }
}