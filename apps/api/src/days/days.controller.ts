import {
  Controller,
  Get,
  Post,
  Body,
  // Patch,
  // Param,
  // Delete,
  HttpStatus,
  Request,
  UseGuards,
} from '@nestjs/common';
import type { AppRequest } from '../shared/interfaces/app-request.interface';
import { AuthGuard } from '../auth/auth.guard';
import { DaysService } from './days.service';
import { CreateDayDto } from './dto/create-day.dto';
import { ApiTags } from '@nestjs/swagger';
// import { UpdateDayDto } from './dto/update-day.dto';
@ApiTags('Days')
@Controller('days')
@UseGuards(AuthGuard)
export class DaysController {
  constructor(private readonly daysService: DaysService) {}

  @Post()
  async day(@Body() data: CreateDayDto, @Request() req: AppRequest) {
    const day = await this.daysService.markDaysAsPaid(
      data.amount,
      req.user.email,
    );
    return {
      statusCode: HttpStatus.OK,
      data: { day },
    };
  }

  @Get()
  async getAll(@Request() req: AppRequest) {
    const days = await this.daysService.getAll(req.user.email);
    return {
      statusCode: HttpStatus.OK,
      data: { days },
    };
  }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.daysService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateDayDto: UpdateDayDto) {
  //   return this.daysService.update(+id, updateDayDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.daysService.remove(+id);
  // }
}
