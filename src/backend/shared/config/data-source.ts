import "reflect-metadata";
import { DataSource } from "typeorm";
import { buildPostgresOptions } from "./postgres.js";
import { User } from "../../domain/users/entities/User.js";
import { CaseMember } from "../../features/cases/entities/CaseMember.js";
import { Model } from "../../domain/models/entities/Model.js";
import { Category } from "../../domain/categories/entities/Category.js";
import { Jurisdiction } from "../../domain/jurisdictions/entities/Jurisdiction.js";
import { Source } from "../../domain/sources/entities/Source.js";
import { ModelSource } from "../../domain/models/entities/ModelSource.js";
import { migrationGlob } from "../scripts/migration-files.js";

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
