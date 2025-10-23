import { IsNotEmpty, IsOptional, IsString, IsNumber } from "class-validator";

export class CreateBotDto {
  @IsNumber()
  @IsNotEmpty()
  telegram_id: number;

  @IsString()
  @IsNotEmpty()
  full_name: string;

  @IsOptional()
  @IsString()
  phone_number?: string;

  @IsOptional()
  @IsString()
  certificate_serial?: string;

  @IsOptional()
  @IsNumber()
  hatim_count?: number;
}
