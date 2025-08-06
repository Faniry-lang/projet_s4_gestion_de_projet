import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { ChefCuisinierService } from './chef-cuisinier.service';
import { extname } from 'path';
import { Menus } from '../entities/Menus';
import { CreateMenuMultipartDto } from './dto/create-menu.dto';
import { Ingredients } from '../entities/Ingredients';
import { ParseFilePipe, FileTypeValidator, MaxFileSizeValidator } from '@nestjs/common';

@Controller('chef-cuisinier')
export class ChefCuisinierController {
  constructor(private readonly chefCuisinierService: ChefCuisinierService) {}

  @Get('menus')
  async getAllMenus(): Promise<Menus[]> {
    return this.chefCuisinierService.getAllMenus();
  }

  @Get('ingredients')
  async getAllIngredients(): Promise<Ingredients[]> {
    return this.chefCuisinierService.getAllIngredients();
  }

@Post('menus')
@UseInterceptors(
  FileInterceptor('photo', {
    storage: diskStorage({
      destination: './uploads/menus', 
      filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const extension = extname(file.originalname);
        callback(null, `${file.fieldname}-${uniqueSuffix}${extension}`);
      },
    }),
    limits: {
      fileSize: 5 * 1024 * 1024, 
    },
    fileFilter: (req, file, cb) => {
      const allowedMimeTypes = ['image/jpeg', 'image/png'];

      if (!allowedMimeTypes.includes(file.mimetype)) {
        console.log('Type MIME refusé :', file.mimetype);
        return cb(new Error('Type de fichier non autorisé'), false);
      }

      cb(null, true); 
    }
  })
)async createMenu(
  @Body() dto: CreateMenuMultipartDto,
  @UploadedFile(
    new ParseFilePipe({
      validators: [
        new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), 
      ],
      fileIsRequired: false,
    })
  )
  file: Express.Multer.File,
) {
  const recettesDto = JSON.parse(dto.recette);

  const payload = {
    ...dto,
    prix_carte: dto.prix_carte,
    temps_preparation: dto.temps_preparation,
    recette: recettesDto,
  };

  return this.chefCuisinierService.createMenu(payload, file?.filename);
}

  @Get('commandes/today')
  async getCommandesToday() {
    return this.chefCuisinierService.filterCommandes(new Date());
  }

  @Get('commandes/all')
  async getAllCommandes() {
    return this.chefCuisinierService.getAllCommandes();
  }

}

