import { IsOptional, IsString } from 'class-validator';

export class CreateAccompagnementMultipartDto {
  @IsString()
  nom: string;

  @IsString()
  type: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  prixunitaire: string;
}
