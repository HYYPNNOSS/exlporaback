import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    userId: string;
    locationId: string;
    startTime: string;
    endTime?: string;
  }) {
    // Get the location to find the provider and price
    const location = await this.prisma.location.findUnique({
      where: { id: data.locationId },
      include: { user: true },
    });

    if (!location) {
      throw new NotFoundException('Location not found');
    }

    const price = location.price || 0;
    const commission = price * 0.15; // 15% platform commission

    // Create the booking
    const booking = await this.prisma.booking.create({
      data: {
        userId: data.userId,
        providerId: location.userId,
        locationId: data.locationId,
        price,
        commission,
        startTime: new Date(data.startTime),
        endTime: data.endTime ? new Date(data.endTime) : null,
        status: 'PENDING',
      },
      include: {
        location: { include: { category: true } },
        user: { select: { id: true, name: true, email: true } },
        provider: { select: { id: true, name: true, email: true, businessName: true } },
      },
    });

    // Create notification for the business owner
    await this.prisma.notification.create({
      data: {
        userId: location.userId,
        type: 'NEW_BOOKING',
        title: 'New Booking Request',
        body: `${booking.user.name || 'A user'} wants to book "${location.title}"`,
        data: JSON.stringify({ bookingId: booking.id, locationId: location.id }),
      },
    });

    return booking;
  }

  async findUserBookings(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: {
        location: { include: { category: true } },
        provider: { select: { id: true, name: true, businessName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findProviderBookings(providerId: string) {
    return this.prisma.booking.findMany({
      where: { providerId },
      include: {
        location: { include: { category: true } },
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(bookingId: string, userId: string, status: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { location: true, user: true, provider: true },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    // Only the provider can confirm/complete, user or provider can cancel
    if (status === 'CONFIRMED' || status === 'COMPLETED') {
      if (booking.providerId !== userId) {
        throw new ForbiddenException('Only the provider can confirm or complete bookings');
      }
    }

    if (status === 'CANCELLED') {
      if (booking.userId !== userId && booking.providerId !== userId) {
        throw new ForbiddenException('Only the booking parties can cancel');
      }
    }

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status },
      include: {
        location: { include: { category: true } },
        user: { select: { id: true, name: true, email: true } },
        provider: { select: { id: true, name: true, businessName: true } },
      },
    });

    // Notify the other party
    const notifyUserId = userId === booking.providerId ? booking.userId : booking.providerId;
    const statusMessages: Record<string, string> = {
      CONFIRMED: `Your booking for "${booking.location.title}" has been confirmed!`,
      CANCELLED: `Booking for "${booking.location.title}" has been cancelled.`,
      COMPLETED: `Your experience at "${booking.location.title}" is complete. Leave a review!`,
    };

    await this.prisma.notification.create({
      data: {
        userId: notifyUserId,
        type: `BOOKING_${status}`,
        title: `Booking ${status.charAt(0) + status.slice(1).toLowerCase()}`,
        body: statusMessages[status] || `Booking status updated to ${status}`,
        data: JSON.stringify({ bookingId: booking.id }),
      },
    });

    return updated;
  }

  async findOne(bookingId: string) {
    return this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        location: { include: { category: true } },
        user: { select: { id: true, name: true, email: true } },
        provider: { select: { id: true, name: true, businessName: true } },
      },
    });
  }
}
