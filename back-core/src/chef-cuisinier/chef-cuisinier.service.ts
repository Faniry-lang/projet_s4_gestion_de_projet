import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Menus } from '../entities/Menus';
import { Recettes } from '../entities/Recettes';
import { Ingredients } from '../entities/Ingredients';
import { DataSource, In, Repository } from 'typeorm';
import { CreateMenuMultipartDto } from './dto/create-menu.dto';
import { CommandesIndividuelles } from '../entities/CommandesIndividuelles';

@Injectable()
export class ChefCuisinierService {
  constructor(
    private dataSource: DataSource,

    @InjectRepository(Menus)
    private readonly menusRepo: Repository<Menus>,

    @InjectRepository(Recettes)
    private readonly recettesRepo: Repository<Recettes>,

    @InjectRepository(Ingredients)
    private readonly ingredientsRepo: Repository<Ingredients>,
  ) {}

async createMenu(dto: CreateMenuMultipartDto, photoFilename?: string): Promise<Menus> {
  const qr = this.dataSource.createQueryRunner();
  await qr.connect();
  await qr.startTransaction();

  try {
    // Étape 1 : parser la recette
  const recettesDto: { ingredient_id: number; quantite: number }[] =
    typeof dto.recette === 'string' ? JSON.parse(dto.recette) : dto.recette;

    // Étape 2 : transformer les champs string -> number
    const prixCarte = parseFloat(dto.prix_carte);
    const tempsPreparation = parseInt(dto.temps_preparation, 10);

    // Étape 3 : créer le menu
    const menu = qr.manager.create(Menus, {
      nom: dto.nom,
      description: dto.description,
      prixCarte,
      tempsPreparation,
      disponible: false,
      valide: false,
      photoUrl: photoFilename || null,
    });

    const savedMenu = await qr.manager.save(menu);

    // Étape 4 : récupérer les ingrédients
    const ingredientIds = recettesDto.map((r) => r.ingredient_id);
    const ingredients = await qr.manager.findBy(Ingredients, { id: In(ingredientIds) });
    if (ingredients.length !== ingredientIds.length) {
      throw new BadRequestException('Un ou plusieurs ingrédients sont invalides.');
    }

    // Étape 5 : créer les recettes
    const recettesEntities = recettesDto.map((rd) => {
      const ing = ingredients.find((i) => i.id === rd.ingredient_id);
      if (!ing) throw new BadRequestException(`Ingrédient ${rd.ingredient_id} introuvable`);
      const recette = new Recettes();
      recette.menu = Promise.resolve(savedMenu);
      recette.menuId = savedMenu.id;
      recette.ingredient = Promise.resolve(ing);
      recette.ingredientId = ing.id;
      recette.quantite = rd.quantite;
      return recette;
    });

    await qr.manager.save(recettesEntities);
    await qr.commitTransaction();

    return this.menusRepo.findOne({
      where: { id: savedMenu.id },
      relations: { recettes: { ingredient: true } },
    });
  } catch (err) {
    await qr.rollbackTransaction();
    throw err;
  } finally {
    await qr.release();
  }
}

  async getAllMenus()
  {
    return this.menusRepo.find();
  }

  async getAllIngredients()
  {
    return this.ingredientsRepo.find();
  }

  async filterCommandes(date: Date = new Date()) {
    const dateStr = date.toISOString().split('T')[0]; 

    const result = await this.dataSource
      .getRepository(CommandesIndividuelles)
      .createQueryBuilder('c')
      .leftJoin('c.commandesIndividuellesDetails', 'd')
      .leftJoin('c.client', 'client')
      .select('c.id', 'id')
      .addSelect('c.numeroCommande', 'numero_commande')
      .addSelect('c.dateCommande', 'date_commande')
      .addSelect('SUM(d.quantite * d.prixUnitaire)', 'montant_total')
      .addSelect('SUM(d.quantite)', 'total_quantite')
      .addSelect('client.nom', 'nom_client')
      .where('DATE(c.dateCommande) = :today', { today: dateStr })
      .groupBy('c.id, client.nom, c.numeroCommande, c.dateCommande')
      .getRawMany();

    return result;
  }

  async getAllCommandes() {
  const result = await this.dataSource
    .getRepository(CommandesIndividuelles)
    .createQueryBuilder('c')
    .leftJoin('c.commandesIndividuellesDetails', 'd')
    .leftJoin('c.client', 'client')
    .select('c.id', 'id')
    .addSelect('c.numeroCommande', 'numero_commande')
    .addSelect('c.dateCommande', 'date_commande')
    .addSelect('SUM(d.quantite * d.prixUnitaire)', 'montant_total')
    .addSelect('SUM(d.quantite)', 'total_quantite')
    .addSelect('client.nom', 'nom_client')
    .groupBy('c.id, client.nom, c.numeroCommande, c.dateCommande')
    .getRawMany();

  return result;
}

}
