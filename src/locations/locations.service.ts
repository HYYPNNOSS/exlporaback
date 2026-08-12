import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LocationsService {
  private readonly logger = new Logger(LocationsService.name);

  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.location.findMany({
      include: { category: true, user: true },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getDiscoverFeed() {
    const allLocations = await this.prisma.location.findMany({
      include: {
        category: true,
        user: { select: { name: true, businessName: true } },
        reviews: { select: { rating: true } },
      }
    });

    // Helper to calculate rating
    const getRating = (loc: any) => loc.reviews.length ? loc.reviews.reduce((a: number, b: any) => a + b.rating, 0) / loc.reviews.length : 0;

    // Categories with counts
    const categoriesRaw = await this.prisma.category.findMany({
      include: {
        _count: { select: { locations: true } }
      }
    });

    const categories = categoriesRaw.map(c => ({
      id: c.id,
      label: c.name,
      emoji: c.icon,
      count: c._count.locations,
      color: '#FF6B2C', // Default color, can be dynamic
    }));

    // Process locations
    const processed = allLocations.map(loc => ({
      ...loc,
      averageRating: getRating(loc),
    }));

    // Sort by rating for trending
    const trending = [...processed].sort((a, b) => b.averageRating - a.averageRating);

    // Featured (top 3)
    const featured = trending.slice(0, 3).map((loc, i) => ({
      id: loc.id,
      title: loc.title,
      subtitle: loc.price === 0 ? 'Free' : `From £${loc.price}`,
      emoji: loc.category?.icon || '📍',
      badge: i === 0 ? 'TOP RATED' : (i === 1 ? 'POPULAR' : 'NEW'),
      gradient: i === 0 ? '#FF6B2C' : (i === 1 ? '#E84393' : '#6C5CE7'),
    }));

    // Happening now (just mock 2 for now, e.g. Events)
    const happeningNow = processed
      .filter(loc => loc.category?.name === 'Events')
      .slice(0, 2)
      .map(loc => ({
        id: loc.id,
        emoji: loc.category?.icon,
        title: loc.title,
        location: loc.title.substring(0, 15) + '...',
        time: 'Now · Ends 11PM',
        attendees: Math.floor(Math.random() * 50) + 10,
      }));

    return {
      featured,
      categories,
      happeningNow,
      trending: trending.slice(3, 10).map(loc => ({
        id: loc.id,
        emoji: loc.category?.icon || '📍',
        title: loc.title,
        host: loc.user?.businessName || loc.user?.name || 'Explora Host',
        distance: '0.5km',
        price: loc.price === 0 ? 'Free' : `£${loc.price}`,
        status: loc.price === 0 ? 'online' : 'available',
        rating: loc.averageRating > 0 ? loc.averageRating.toFixed(1) : 'New',
      })),
    };
  }

  async findOne(id: string) {
    const location = await this.prisma.location.findUnique({
      where: { id },
      include: {
        category: true,
        user: { select: { id: true, name: true, email: true, businessName: true } },
        reviews: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
        },
        _count: { select: { bookings: true, reviews: true, favorites: true } },
      },
    });

    if (!location) return null;

    // Calculate average rating
    const avgRating = location.reviews.length > 0
      ? location.reviews.reduce((sum, r) => sum + r.rating, 0) / location.reviews.length
      : 0;

    return {
      ...location,
      averageRating: Math.round(avgRating * 10) / 10,
    };
  }

  async create(data: any) {
    // Upsert or get category first
    const category = await this.prisma.category.upsert({
      where: { name: data.categoryName },
      update: {},
      create: { name: data.categoryName, icon: '📍' },
    });

    return this.prisma.location.create({
      data: {
        title: data.title,
        description: data.description,
        price: parseFloat(data.price) || 0,
        lat: parseFloat(data.lat),
        lng: parseFloat(data.lng),
        images: data.images,
        userId: data.userId,
        categoryId: category.id,
      },
      include: { category: true, user: true }
    });
  }
}
