// api/src/borrow-requests/borrow-requests.controller.ts
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { BorrowRequestsService } from './borrow-requests.service';
import {
  CreateBorrowRequestDto,
  UpdateBorrowRequestStatusDto,
} from './dto/create-borrow-request.dto';

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Post()
  create(@Request() req: any, @Body() dto: CreateBorrowRequestDto) {
    const userId = req.user.userId ?? req.user.sub ?? req.user.id;
    return this.borrowRequestsService.create(userId, dto);
  }

  @Get('my')
  findMine(@Request() req: any) {
    const userId = req.user.userId ?? req.user.sub ?? req.user.id;
    return this.borrowRequestsService.findMine(userId);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  findAll() {
    return this.borrowRequestsService.findAllForAdmin();
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateBorrowRequestStatusDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }
} 