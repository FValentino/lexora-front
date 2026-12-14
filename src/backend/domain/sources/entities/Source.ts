import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity({ name: "sources", schema: "public" })
export class Source {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ type: "varchar", length: 30 })
    type!: string;

    @Column({ type: "varchar", length: 300 })
    title!: string;

    @Column({ type: "varchar", length: 200, nullable: true })
    issuer!: string | null;

    @Column({ type: "text", nullable: true })
    url!: string | null;

    @Column({ name: "storage_key", type: "text", nullable: true, unique: true })
    storageKey!: string | null;

    @Column({ name: "file_name", type: "varchar", length: 255, nullable: true })
    fileName!: string | null;

    @Column({ name: "content_type", type: "varchar", length: 100, nullable: true })
    contentType!: string | null;

    @Column({ name: "size_bytes", type: "integer", nullable: true })
    sizeBytes!: number | null;

    @Column({ type: "varchar", length: 20, default: "disponible" })
    status!: "pendiente" | "disponible";

    @Column({ name: "jurisdiction_id", type: "uuid", nullable: true })
    jurisdictionId!: string | null;

    @Column({ name: "published_at", type: "date", nullable: true })
    publishedAt!: Date | null;

    @Column({ name: "reviewed_at", type: "timestamptz", nullable: true })
    reviewedAt!: Date | null;

    @Column({ type: "text", nullable: true })
    notes!: string | null;

    @Column({ type: "varchar", length: 20, default: "institution" })
    visibility!: string;

    @Column({ name: "created_by", type: "uuid" })
    createdBy!: string;

    @CreateDateColumn({ name: "created_at", type: "timestamptz" })
    createdAt!: Date;
}