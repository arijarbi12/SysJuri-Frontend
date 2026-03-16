# Backend SysJuri - Guide de développement

## Architecture

Le backend est développé avec **NestJS** et utilise **PostgreSQL** pour la base de données.

## Installation

```bash
npm install -g @nestjs/cli
nest new sysjuri-backend
cd sysjuri-backend
npm install @nestjs/typeorm typeorm pg bcrypt @nestjs/jwt @nestjs/passport passport passport-jwt
```

## Structure des dossiers

```
src/
├── auth/
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── auth.module.ts
│   ├── jwt.strategy.ts
│   └── jwt-auth.guard.ts
├── entities/
│   ├── utilisateur.entity.ts
│   ├── role.entity.ts
│   ├── permission.entity.ts
│   ├── dossier.entity.ts
│   ├── client.entity.ts
│   ├── document.entity.ts
│   ├── notification.entity.ts
│   ├── tache.entity.ts
│   ├── delai.entity.ts
│   ├── rappel.entity.ts
│   ├── agenda.entity.ts
│   ├── consultation.entity.ts
│   └── historique-action.entity.ts
├── modules/
│   ├── dossier/
│   ├── document/
│   ├── tache/
│   ├── delai/
│   ├── notification/
│   ├── agenda/
│   ├── consultation/
│   └── admin/
├── shared/
│   ├── decorators/
│   └── interceptors/
└── app.module.ts
```

## Configuration PostgreSQL

### 1. Créer la base de données

```sql
CREATE DATABASE sysjuri;
```

### 2. Entities TypeORM

#### Utilisateur Entity

\`\`\`typescript
import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, JoinTable, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Role } from './role.entity';
import { Dossier } from './dossier.entity';
import { Document } from './document.entity';
import { Notification } from './notification.entity';
import { HistoriqueAction } from './historique-action.entity';
import { Tache } from './tache.entity';

@Entity('utilisateurs')
export class Utilisateur {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ nullable: true })
  photo: string;

  @Column({ default: true })
  actif: boolean;

  @ManyToMany(() => Role, role => role.utilisateurs)
  @JoinTable({ name: 'utilisateur_roles' })
  roles: Role[];

  @OneToMany(() => Dossier, dossier => dossier.utilisateur)
  dossiers: Dossier[];

  @OneToMany(() => Document, document => document.utilisateur)
  documents: Document[];

  @OneToMany(() => Tache, tache => tache.assignee)
  taches: Tache[];

  @OneToMany(() => HistoriqueAction, histoire => histoire.utilisateur)
  actions: HistoriqueAction[];

  @CreateDateColumn()
  dateCreation: Date;

  @UpdateDateColumn()
  dateModification: Date;
}
\`\`\`

#### Role Entity

\`\`\`typescript
import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, ManyToOne, JoinTable } from 'typeorm';
import { Utilisateur } from './utilisateur.entity';

export enum RoleType {
  ADMIN = 'ADMIN',
  AVOCAT = 'AVOCAT',
  ASSISTANTE_BUREAU = 'ASSISTANTE_BUREAU',
  ASSISTANTE_TRIBUNAL = 'ASSISTANTE_TRIBUNAL'
}

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: RoleType })
  type: RoleType;

  @ManyToMany(() => Utilisateur, utilisateur => utilisateur.roles)
  utilisateurs: Utilisateur[];
}
\`\`\`

#### Dossier Entity

\`\`\`typescript
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn, JoinColumn } from 'typeorm';
import { Utilisateur } from './utilisateur.entity';
import { Client } from './client.entity';
import { Document } from './document.entity';
import { Tache } from './tache.entity';
import { DelaiProcedural } from './delai.entity';
import { EvenementAgenda } from './agenda.entity';
import { Notification } from './notification.entity';
import { ConsultationPayante } from './consultation.entity';
import { HistoriqueAction } from './historique-action.entity';

export enum StatutDossier {
  OUVERT = 'OUVERT',
  EN_COURS = 'EN_COURS',
  SUSPENDU = 'SUSPENDU',
  FERME = 'FERME',
  ARCHIVE = 'ARCHIVE'
}

@Entity('dossiers')
export class Dossier {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  reference: string;

  @Column()
  objet: string;

  @Column({ type: 'enum', enum: StatutDossier, default: StatutDossier.OUVERT })
  statut: StatutDossier;

  @ManyToOne(() => Client, client => client.dossiers)
  @JoinColumn()
  client: Client;

  @ManyToOne(() => Utilisateur, utilisateur => utilisateur.dossiers)
  @JoinColumn()
  utilisateur: Utilisateur;

  @OneToMany(() => Document, document => document.dossier, { cascade: true })
  documents: Document[];

  @OneToMany(() => Tache, tache => tache.dossier, { cascade: true })
  taches: Tache[];

  @OneToMany(() => DelaiProcedural, delai => delai.dossier, { cascade: true })
  delais: DelaiProcedural[];

  @OneToMany(() => EvenementAgenda, evenement => evenement.dossier, { cascade: true })
  evenements: EvenementAgenda[];

  @OneToMany(() => Notification, notification => notification.dossier, { cascade: true })
  notifications: Notification[];

  @OneToMany(() => ConsultationPayante, consultation => consultation.dossier)
  consultations: ConsultationPayante[];

  @OneToMany(() => HistoriqueAction, action => action.dossier, { cascade: true })
  actions: HistoriqueAction[];

  @CreateDateColumn()
  dateCreation: Date;

  @UpdateDateColumn()
  dateModification: Date;
}
\`\`\`

#### Client Entity

\`\`\`typescript
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn } from 'typeorm';
import { Dossier } from './dossier.entity';
import { ConsultationPayante } from './consultation.entity';

@Entity('clients')
export class Client {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  photo: string;

  @OneToMany(() => Dossier, dossier => dossier.client)
  dossiers: Dossier[];

  @OneToMany(() => ConsultationPayante, consultation => consultation.client)
  consultations: ConsultationPayante[];

  @CreateDateColumn()
  dateCreation: Date;
}
\`\`\`

#### Document Entity

\`\`\`typescript
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { Dossier } from './dossier.entity';
import { Utilisateur } from './utilisateur.entity';

@Entity('documents')
export class Document {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nomFichier: string;

  @Column()
  type: string;

  @Column()
  urlStockage: string;

  @ManyToOne(() => Dossier, dossier => dossier.documents, { onDelete: 'CASCADE' })
  @JoinColumn()
  dossier: Dossier;

  @ManyToOne(() => Utilisateur, utilisateur => utilisateur.documents)
  @JoinColumn()
  utilisateur: Utilisateur;

  @CreateDateColumn()
  dateUpload: Date;
}
\`\`\`

#### Tâche Entity

\`\`\`typescript
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, JoinColumn } from 'typeorm';
import { Dossier } from './dossier.entity';
import { Utilisateur } from './utilisateur.entity';

export enum EtatTache {
  A_FAIRE = 'A_FAIRE',
  EN_COURS = 'EN_COURS',
  COMPLETEE = 'COMPLETEE',
  REMISE = 'REMISE'
}

@Entity('taches')
export class Tache {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  titre: string;

  @Column({ nullable: true })
  description: string;

  @Column({ type: 'enum', enum: EtatTache, default: EtatTache.A_FAIRE })
  etat: EtatTache;

  @Column()
  dateEcheance: Date;

  @ManyToOne(() => Dossier, dossier => dossier.taches, { onDelete: 'CASCADE' })
  @JoinColumn()
  dossier: Dossier;

  @ManyToOne(() => Utilisateur, utilisateur => utilisateur.taches)
  @JoinColumn()
  assignee: Utilisateur;

  @CreateDateColumn()
  dateCreation: Date;

  @UpdateDateColumn()
  dateModification: Date;
}
\`\`\`

#### Délai Procédural Entity

\`\`\`typescript
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn, JoinColumn } from 'typeorm';
import { Dossier } from './dossier.entity';
import { Rappel } from './rappel.entity';

export enum EtatDelai {
  A_VENIR = 'A_VENIR',
  EN_RETARD = 'EN_RETARD',
  DEPASSEE = 'DEPASSEE',
  COMPLETEE = 'COMPLETEE'
}

@Entity('delais_proceduraux')
export class DelaiProcedural {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  type: string;

  @Column()
  dateLimite: Date;

  @Column({ type: 'enum', enum: EtatDelai, default: EtatDelai.A_VENIR })
  etat: EtatDelai;

  @Column({ nullable: true })
  description: string;

  @ManyToOne(() => Dossier, dossier => dossier.delais, { onDelete: 'CASCADE' })
  @JoinColumn()
  dossier: Dossier;

  @OneToMany(() => Rappel, rappel => rappel.delai, { cascade: true })
  rappels: Rappel[];

  @CreateDateColumn()
  dateCreation: Date;

  @UpdateDateColumn()
  dateModification: Date;
}
\`\`\`

#### Notification Entity

\`\`\`typescript
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { Dossier } from './dossier.entity';
import { Utilisateur } from './utilisateur.entity';
import { Client } from './client.entity';

export enum CanalNotif {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  IN_APP = 'IN_APP'
}

export enum TypeNotification {
  DOSSIER_MISE_A_JOUR = 'DOSSIER_MISE_A_JOUR',
  CHANGEMENT_STATUT = 'CHANGEMENT_STATUT',
  RAPPEL_DELAI = 'RAPPEL_DELAI',
  TACHE_ASSIGNEE = 'TACHE_ASSIGNEE',
  NOUVEL_EVENEMENT = 'NOUVEL_EVENEMENT'
}

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: CanalNotif })
  canal: CanalNotif;

  @Column({ type: 'enum', enum: TypeNotification })
  type: TypeNotification;

  @Column()
  message: string;

  @Column({ default: false })
  lu: boolean;

  @ManyToOne(() => Dossier, dossier => dossier.notifications, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn()
  dossier: Dossier;

  @ManyToOne(() => Utilisateur, { nullable: true })
  @JoinColumn()
  utilisateur: Utilisateur;

  @ManyToOne(() => Client, { nullable: true })
  @JoinColumn()
  client: Client;

  @CreateDateColumn()
  dateEnvoi: Date;
}
\`\`\`

## Configuration TypeORM (app.module.ts)

\`\`\`typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { envConfig } from './config/env.config';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
      database: process.env.DB_NAME || 'sysjuri',
      entities: ['src/**/*.entity.ts'],
      synchronize: true, // À false en production
      logging: true
    }),
    AuthModule,
    // Autres modules
  ],
})
export class AppModule {}
\`\`\`

## Script d'initialisation PostgreSQL

Créez un fichier \`init.sql\` :

\`\`\`sql
-- Créer l'extension pour UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Créer les rôles
INSERT INTO roles (type) VALUES ('ADMIN');
INSERT INTO roles (type) VALUES ('AVOCAT');
INSERT INTO roles (type) VALUES ('ASSISTANTE_BUREAU');
INSERT INTO roles (type) VALUES ('ASSISTANTE_TRIBUNAL');

-- Créer un utilisateur admin par défaut
INSERT INTO utilisateurs (nom, email, password, actif, "dateCreation", "dateModification")
VALUES ('Admin', 'admin@cabinet.fr', '$2a$10$...hashed_password...', true, NOW(), NOW());

-- Assigner le rôle admin
INSERT INTO utilisateur_roles (utilisateurId, roleId)
SELECT u.id, r.id FROM utilisateurs u, roles r WHERE u.email = 'admin@cabinet.fr' AND r.type = 'ADMIN';
\`\`\`

## Services principaux

### Auth Service

\`\`\`typescript
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Utilisateur } from '../entities/utilisateur.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Utilisateur)
    private utilisateurRepository: Repository<Utilisateur>,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.utilisateurRepository.findOne({
      where: { email },
      relations: ['roles'],
    });

    if (user && await bcrypt.compare(password, user.password)) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { sub: user.id, email: user.email, roles: user.roles };
    return {
      access_token: this.jwtService.sign(payload),
      refreshToken: this.jwtService.sign(payload, { expiresIn: '7d' }),
      user,
    };
  }

  async register(nom: string, email: string, password: string) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = this.utilisateurRepository.create({
      nom,
      email,
      password: hashedPassword,
    });
    return this.utilisateurRepository.save(user);
  }
}
\`\`\`

### Dossier Service

\`\`\`typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Dossier, StatutDossier } from '../entities/dossier.entity';
import { HistoriqueAction } from '../entities/historique-action.entity';

@Injectable()
export class DossierService {
  constructor(
    @InjectRepository(Dossier)
    private dossierRepository: Repository<Dossier>,
    @InjectRepository(HistoriqueAction)
    private historiqueRepository: Repository<HistoriqueAction>,
  ) {}

  async create(createDossierDto: any, utilisateur: Utilisateur) {
    const dossier = this.dossierRepository.create({
      ...createDossierDto,
      utilisateur,
      statut: StatutDossier.OUVERT,
    });
    const saved = await this.dossierRepository.save(dossier);

    // Enregistrer dans l'historique
    await this.historiqueRepository.save({
      dossier: saved,
      utilisateur,
      action: 'CREATION',
      description: 'Dossier créé',
    });

    return saved;
  }

  async findAll() {
    return this.dossierRepository.find({
      relations: ['client', 'utilisateur', 'documents', 'taches', 'delais'],
    });
  }

  async findOne(id: number) {
    return this.dossierRepository.findOne({
      where: { id },
      relations: ['client', 'utilisateur', 'documents', 'taches', 'delais', 'actions'],
    });
  }

  async update(id: number, updateDossierDto: any, utilisateur: Utilisateur) {
    await this.dossierRepository.update(id, updateDossierDto);
    const dossier = await this.findOne(id);

    // Enregistrer dans l'historique
    await this.historiqueRepository.save({
      dossier,
      utilisateur,
      action: 'MODIFICATION',
      description: 'Dossier modifié',
    });

    return dossier;
  }

  async search(termo: string) {
    return this.dossierRepository
      .createQueryBuilder('dossier')
      .where('dossier.reference ILIKE :termo', { termo: \`%\${termo}%\` })
      .orWhere('dossier.objet ILIKE :termo', { termo: \`%\${termo}%\` })
      .leftJoinAndSelect('dossier.client', 'client')
      .leftJoinAndSelect('dossier.utilisateur', 'utilisateur')
      .getMany();
  }
}
\`\`\`

## Variables d'environnement (.env)

\`\`\`
PORT=8080
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=sysjuri
JWT_SECRET=your-secret-key-here
JWT_EXPIRATION=3600
\`\`\`

## Endpoints API principaux

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/refresh
- POST /api/auth/logout

### Dossiers
- GET /api/dossiers
- GET /api/dossiers/:id
- POST /api/dossiers
- PUT /api/dossiers/:id
- DELETE /api/dossiers/:id
- GET /api/dossiers/search?termo=...

### Documents
- GET /api/documents/dossier/:dossierId
- POST /api/documents/upload
- DELETE /api/documents/:id
- GET /api/documents/:id/download

### Tâches
- GET /api/taches
- POST /api/taches
- PUT /api/taches/:id
- PATCH /api/taches/:id/etat
- DELETE /api/taches/:id

### Admin
- GET /api/admin/utilisateurs
- POST /api/admin/utilisateurs
- PUT /api/admin/utilisateurs/:id
- PATCH /api/admin/utilisateurs/:id/deactivate
- POST /api/admin/maintenance/enable
- POST /api/admin/maintenance/disable
- GET /api/admin/backup

## Déploiement

### Docker Compose

\`\`\`yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: sysjuri
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  api:
    build: .
    ports:
      - "8080:8080"
    depends_on:
      - postgres
    environment:
      DB_HOST: postgres
      DB_PORT: 5432
      DB_USER: postgres
      DB_PASSWORD: password
      DB_NAME: sysjuri

volumes:
  postgres_data:
\`\`\`

## Démarrage du backend

\`\`\`bash
npm install
npm run build
npm start
\`\`\`

---

Pour plus de détails, consultez la documentation NestJS: https://docs.nestjs.com
