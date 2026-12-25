import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, Repository } from "typeorm";
import {
  ORDER_STATUS_SYSTEM_DEFAULTS,
  OrderStatus,
} from "../database/entities";

@Injectable()
export class OrderStatusDefaultsService {
  constructor(
    @InjectRepository(OrderStatus)
    private readonly orderStatusRepo: Repository<OrderStatus>,
  ) {}

  /** Ensures all built-in statuses exist for the workspace (`isSystem: true`). */
  async ensureSystemStatuses(
    workspaceId: number,
    manager?: EntityManager,
  ): Promise<void> {
    const orderStatusRepo =
      manager?.getRepository(OrderStatus) ?? this.orderStatusRepo;
    for (const defaults of ORDER_STATUS_SYSTEM_DEFAULTS) {
      const existing = await orderStatusRepo.findOne({
        where: {
          workspaceId,
          category: defaults.category,
          isSystem: true,
        },
      });
      if (existing) {
        continue;
      }

      await orderStatusRepo.save(
        orderStatusRepo.create({
          workspaceId,
          name: defaults.name,
          category: defaults.category,
          color: defaults.color,
          sortOrder: defaults.sortOrder,
          isDefault: defaults.isDefault,
          isSystem: true,
        }),
      );
    }

    const hasDefault = await orderStatusRepo.exist({
      where: { workspaceId, isDefault: true },
    });
    if (!hasDefault) {
      const newStatus = await orderStatusRepo.findOne({
        where: {
          workspaceId,
          category: ORDER_STATUS_SYSTEM_DEFAULTS[0].category,
          isSystem: true,
        },
      });
      if (newStatus) {
        newStatus.isDefault = true;
        await orderStatusRepo.save(newStatus);
      }
    }
  }
}
