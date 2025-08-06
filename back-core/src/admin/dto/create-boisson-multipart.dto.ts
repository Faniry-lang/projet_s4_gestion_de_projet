import { IsOptional, IsString, IsBoolean } from 'class-validator';

export class CreateBoissonMultipartDto {
  @IsString()
  nom: string;

  @IsString()
  prix: string;

  @IsOptional()
  @IsBoolean()
  disponible?: boolean;
}
