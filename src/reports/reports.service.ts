import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { CreateReportDto } from './dtos/create-report.dto';
import { Report } from './report.entity';
import { User } from 'src/users/user.entity';
import { GetEstimateDto } from './dtos/get-estimate.dto';

@Injectable()
export class ReportsService {
  constructor(
    private entityManager: EntityManager,
    @InjectRepository(Report) private repo: Repository<Report>,
  ) {}

  async allReports() {
    const reports = await this.repo.find();
    return reports;
  }

  async approvedReports() {
    const reports = await this.repo.find({ where: { approved: true } });
    return reports;
  }

  create(reportDto: CreateReportDto, user: User) {
    const report = new Report();
    Object.assign(report, reportDto);
    report.user = user;
    return this.repo.save(report);
  }

  findOne(id: number) {
    if (!id) {
      return null;
    }
    return this.repo.findOneBy({ id });
  }

  async remove(id: number) {
    const report = await this.findOne(id);
    if (!report) {
      throw new NotFoundException('Report not found');
    }
    return this.repo.remove(report);
  }

  async changeApproval(id: string, approved: boolean) {
    const report = await this.findOne(parseInt(id));
    if (!report) {
      throw new NotFoundException('report not found');
    }
    report.approved = approved;
    return this.repo.save(report);
  }

  createEstimate({ make, model, lng, lat, year, mileage }: GetEstimateDto) {
    return this.repo
      .createQueryBuilder()
      .select('AVG(price)', 'price')
      .where('make = :make', { make })
      .andWhere('model = :model', { model })
      .andWhere('lng - :lng BETWEEN -5 AND 5', { lng })
      .andWhere('lat - :lat BETWEEN -5 AND 5', { lat })
      .andWhere('year - :year BETWEEN -3 AND 3', { year })
      .andWhere('approved IS TRUE')
      .orderBy('ABS(mileage - :mileage)', 'DESC')
      .setParameters({ mileage })
      .limit(3)
      .getRawOne();
  }

  getEstimate({ make, model, lng, lat, year, mileage }: GetEstimateDto) {
    const query =
      'SELECT AVG(price) as price FROM report WHERE make=? AND model=? AND lat BETWEEN ?-5 AND ?+5 AND lng BETWEEN ?-5 AND ?+5 AND year BETWEEN ?-3 AND ?+3 ORDER BY ABS(?-mileage) ASC LIMIT 3';
    return this.entityManager.query(query, [
      make,
      model,
      lat,
      lat,
      lng,
      lng,
      year,
      year,
      mileage,
    ]);
  }

  getReports = () => {
    return new Promise((resolve, _) => {
      setTimeout(() => {
        resolve([
          {
            id: 1,
            approved: true,
            price: 500000,
            make: 'Toyota',
            model: 'Corolla',
            year: 1980,
            lng: 0,
            lat: 0,
            mileage: 100000,
          },
          {
            id: 6,
            approved: true,
            price: 10000,
            make: 'Ford',
            model: 'Mustang',
            year: 1980,
            lng: 45,
            lat: 45,
            mileage: 50000,
          },
          {
            id: 7,
            approved: true,
            price: 15000,
            make: 'Ford',
            model: 'Mustang',
            year: 1981,
            lng: 45,
            lat: 45,
            mileage: 50000,
          },
          {
            id: 8,
            approved: true,
            price: 20000,
            make: 'Ford',
            model: 'Mustang',
            year: 1982,
            lng: 45,
            lat: 45,
            mileage: 50000,
          },
        ]);
      }, 1000);
    });
  };
}
