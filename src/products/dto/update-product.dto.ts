import { IsArray, IsBoolean, IsNumber, IsOptional, IsString, IsUrl, Min } from 'class-validator';

export class UpdateProductDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsNumber() @Min(0) price?: number;
  @IsOptional() @IsNumber() @Min(0) oldPrice?: number;
  @IsOptional() @IsString() discount?: string;
  @IsOptional() @IsNumber() @Min(0) rating?: number;
  @IsOptional() @IsNumber() @Min(0) reviewsCount?: number;
  @IsOptional() @IsString() badge?: string;
  @IsOptional() @IsString() badgeColor?: string;
  @IsOptional() @IsUrl({ require_protocol: true }) image?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) specs?: string[];
  @IsOptional() @IsBoolean() inStock?: boolean;
}
