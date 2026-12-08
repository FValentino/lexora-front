import "reflect-metadata";
import { DataSource } from "typeorm";
import { buildPostgresOptions } from "./postgres";
import { User } from "../../domain/users/entities/User";
import { CaseMember } from "../../features/cases/entities/CaseMember";
import { Model } from "../../domain/models/entities/Model";
import { Category } from "../../domain/categories/entities/Category";
import { Jurisdiction } from "../../domain/jurisdictions/entities/Jurisdiction";
import { Source } from "../../domain/sources/entities/Source";
import { ModelSource } from "../../domain/models/entities/ModelSource";
import { migrationGlob } from "../scripts/migration-files";

const options = buildPostgresOptions();

export const AppDataSource = new DataSource({
    type: "postgres",
    url: options.url,
    synchronize: false,
    logging: false,
    entities: [User, CaseMember, Model, Category, Jurisdiction, Source, ModelSource],
    migrations: [migrationGlob()],
    extra: {
        ssl: options.ssl,
        max: options.max,
        connectionTimeoutMillis: options.connectionTimeoutMillis,
        idleTimeoutMillis: options.idleTimeoutMillis,
    },
});
