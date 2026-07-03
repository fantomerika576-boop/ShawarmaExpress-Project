import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LocationsService {
  constructor(private prisma: PrismaService) {}

  async getPoints() {
    return this.prisma.point.findMany({ where: { isActive: true } });
  }

  async getPointById(id: string) {
    const point = await this.prisma.point.findUnique({ where: { id } });
    if (!point) throw new NotFoundException('Точку не знайдено');
    return point;
  }

  /**
   * Проверка зоны доставки: находит ближайшую активную точку и сравнивает
   * расстояние с её deliveryRadiusKm. MVP-реализация — радиус от точки;
   * если потребуются полигоны на карте, эта функция заменяется без изменений
   * в остальном коде (интерфейс тот же).
   */
  async checkDeliveryZone(latitude: number, longitude: number) {
    const points = await this.getPoints();

    let nearest: { point: (typeof points)[number]; distanceKm: number } | null = null;

    for (const point of points) {
      const distanceKm = this.haversineDistanceKm(latitude, longitude, point.latitude, point.longitude);
      if (!nearest || distanceKm < nearest.distanceKm) {
        nearest = { point, distanceKm };
      }
    }

    if (!nearest) {
      return { deliverable: false, reason: 'Немає активних точок' };
    }

    const deliverable = nearest.distanceKm <= nearest.point.deliveryRadiusKm;
    return {
      deliverable,
      nearestPointId: nearest.point.id,
      nearestPointName: nearest.point.name,
      distanceKm: Math.round(nearest.distanceKm * 10) / 10,
      reason: deliverable ? null : 'Адреса поза зоною доставки найближчої точки',
    };
  }

  private haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  private toRad(deg: number): number {
    return (deg * Math.PI) / 180;
  }

  // ==================== АДМІН-ПАНЕЛЬ ====================

  async getAllPointsForAdmin() {
    return this.prisma.point.findMany({ orderBy: { name: 'asc' } });
  }

  async createPoint(dto: {
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    workingHoursFrom: string;
    workingHoursTo: string;
    deliveryRadiusKm?: number;
  }) {
    return this.prisma.point.create({ data: dto });
  }

  async updatePoint(
    id: string,
    dto: Partial<{
      name: string;
      address: string;
      latitude: number;
      longitude: number;
      workingHoursFrom: string;
      workingHoursTo: string;
      deliveryRadiusKm: number;
      isActive: boolean;
    }>,
  ) {
    await this.getPointById(id);
    return this.prisma.point.update({ where: { id }, data: dto });
  }

  async deletePoint(id: string) {
    await this.getPointById(id);
    return this.prisma.point.delete({ where: { id } });
  }
}
