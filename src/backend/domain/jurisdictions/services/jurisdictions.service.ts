
import { AppDataSource } from "../../../shared/config/data-source";
import { Jurisdiction } from "../entities/Jurisdiction";

const jurisdictionRepository = AppDataSource.getRepository(Jurisdiction);



export async function getJurisdictions() {
    const jurisdictions = await jurisdictionRepository.find({
        order: {
            name: "ASC"
        }
    });

    return jurisdictions;
}
