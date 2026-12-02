// api/src/borrow-requests/dto/create-borrow-request.dto.ts
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsUUID,
  Min,
} from 'class-validator';
import { BorrowStatus } from '@prisma/client';

export class CreateBorrowRequestDto {
  @IsOptional()
  @IsUUID()
  bookId?: string;

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  bookIds?: string[];

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}

export class UpdateBorrowRequestStatusDto {
  @IsNotEmpty()
  @IsEnum(BorrowStatus)
  status!: BorrowStatus;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsDateString()
  returnDate?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  ratePerDay?: number;
} 