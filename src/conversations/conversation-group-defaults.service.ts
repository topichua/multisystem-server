import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, In, Repository } from "typeorm";
import {
  CONVERSATION_GROUP_SYSTEM_DEFAULTS,
  ConversationGroup,
  ConversationGroupSystemKey,
} from "../database/entities";

@Injectable()
export class ConversationGroupDefaultsService {
  constructor(
    @InjectRepository(ConversationGroup)
    private readonly groupRepo: Repository<ConversationGroup>,
  ) {}

  async ensureSystemGroups(
    workspaceId: number,
    manager?: EntityManager,
  ): Promise<void> {
    const groupRepo =
      manager?.getRepository(ConversationGroup) ?? this.groupRepo;
    for (const key of Object.values(ConversationGroupSystemKey)) {
      const defaults = CONVERSATION_GROUP_SYSTEM_DEFAULTS[key];
      const existing = await groupRepo.findOne({
        where: { workspaceId, systemKey: key },
      });
      if (existing) {
        continue;
      }
      await groupRepo.save(
        groupRepo.create({
          workspaceId,
          name: defaults.name,
          description: null,
          color: defaults.color,
          createdById: null,
          sortOrder: defaults.sortOrder,
          systemKey: key,
          isSystem: true,
        }),
      );
    }
  }

  async resolveSystemGroupId(
    workspaceId: number,
    key: ConversationGroupSystemKey,
  ): Promise<number> {
    await this.ensureSystemGroups(workspaceId);
    const row = await this.groupRepo.findOne({
      where: { workspaceId, systemKey: key },
      select: { id: true },
    });
    if (!row) {
      throw new Error(
        `System conversation group "${key}" missing for workspace ${workspaceId}`,
      );
    }
    return row.id;
  }

  async findSystemGroup(
    workspaceId: number,
    key: ConversationGroupSystemKey,
  ): Promise<ConversationGroup | null> {
    await this.ensureSystemGroups(workspaceId);
    return this.groupRepo.findOne({ where: { workspaceId, systemKey: key } });
  }

  async resolveSystemGroupIds(
    workspaceId: number,
    keys: ConversationGroupSystemKey[],
  ): Promise<number[]> {
    if (keys.length === 0) {
      return [];
    }
    await this.ensureSystemGroups(workspaceId);
    const rows = await this.groupRepo.find({
      where: { workspaceId, systemKey: In(keys) },
      select: { id: true },
    });
    return rows.map((row) => row.id);
  }
}
