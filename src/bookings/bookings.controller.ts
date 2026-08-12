import { Controller, Get, Post, Patch, Body, Param, UseGuards, Req } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  async create(@Body() body: any, @Req() req: any) {
    return this.bookingsService.create({
      userId: req.user.id,
      locationId: body.locationId,
      startTime: body.startTime,
      endTime: body.endTime,
    });
  }

  @Get()
  async findUserBookings(@Req() req: any) {
    return this.bookingsService.findUserBookings(req.user.id);
  }

  @Get('provider')
  async findProviderBookings(@Req() req: any) {
    return this.bookingsService.findProviderBookings(req.user.id);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.bookingsService.findOne(id);
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: string },
    @Req() req: any,
  ) {
    return this.bookingsService.updateStatus(id, req.user.id, body.status);
  }
}
