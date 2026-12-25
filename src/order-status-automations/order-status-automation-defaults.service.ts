import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, Repository } from "typeorm";
import {
  AutomationActionType,
  AutomationOrigin,
  AutomationSourceType,
  OrderDeliveryStatus,
  OrderPaymentStatus,
  OrderStatus,
  OrderStatusAutomation,
  OrderStatusAutomationCondition,
  OrderStatusCategory,
} from "../database/entities";

export const AUTOMATION_TEMPLATE_KEYS = {
  DELIVERY_DELIVERED_TO_COMPLETED: "delivery.delivered_to_completed",
  PAYMENT_PAID_TO_CONFIRMED: "payment.paid_to_confirmed",
} as const;

@Injectable()
export class OrderStatusAutomationDefaultsService {
  constructor(
    @InjectRepository(OrderStatusAutomation)
    private readonly automationRepo: Repository<OrderStatusAutomation>,
    @InjectRepository(OrderStatusAutomationCondition)
    private readonly conditionRepo: Repository<OrderStatusAutomationCondition>,
    @InjectRepository(OrderStatus)
    private readonly orderStatusRepo: Repository<OrderStatus>,
  ) {}

  async createRecommendedDeliveryAutomations(
    workspaceId: number,
    manager?: EntityManager,
  ): Promise<void> {
    const completedId = await this.findSystemStatusId(
      workspaceId,
      OrderStatusCategory.completed,
      manager,
    );

    if (completedId != null) {
      await this.createTemplateIfMissing({
        manager,
        workspaceId,
        templateKey: AUTOMATION_TEMPLATE_KEYS.DELIVERY_DELIVERED_TO_COMPLETED,
        name: "Завершити отримане замовлення",
        conditions: [
          {
            sourceType: AutomationSourceType.delivery_status,
            sourceStatus: OrderDeliveryStatus.delivered,
          },
        ],
        targetOrderStatusId: completedId,
        isActive: false,
      });
    }
  }

  async createRecommendedPaymentAutomations(
    workspaceId: number,
    manager?: EntityManager,
  ): Promise<void> {
    const confirmedId = await this.findSystemStatusId(
      workspaceId,
      OrderStatusCategory.confirmed,
      manager,
    );
    if (confirmedId == null) {
      return;
    }

    await this.createTemplateIfMissing({
      manager,
      workspaceId,
      templateKey: AUTOMATION_TEMPLATE_KEYS.PAYMENT_PAID_TO_CONFIRMED,
      name: "Підтвердити оплачене замовлення",
      conditions: [
        {
          sourceType: AutomationSourceType.payment_status,
          sourceStatus: OrderPaymentStatus.paid,
        },
      ],
      targetOrderStatusId: confirmedId,
      isActive: false,
    });
  }

  private async findSystemStatusId(
    workspaceId: number,
    category: OrderStatusCategory,
    manager?: EntityManager,
  ): Promise<number | null> {
    const orderStatusRepo =
      manager?.getRepository(OrderStatus) ?? this.orderStatusRepo;
    const row = await orderStatusRepo.findOne({
      where: { workspaceId, category, isSystem: true },
      order: { sortOrder: "ASC", id: "ASC" },
    });
    return row?.id ?? null;
  }

  private async createTemplateIfMissing(input: {
    manager?: EntityManager;
    workspaceId: number;
    templateKey: string;
    name: string;
    conditions: Array<{
      sourceType: AutomationSourceType;
      sourceStatus: string;
    }>;
    targetOrderStatusId: number;
    isActive: boolean;
  }): Promise<void> {
    const automationRepo =
      input.manager?.getRepository(OrderStatusAutomation) ??
      this.automationRepo;
    const conditionRepo =
      input.manager?.getRepository(OrderStatusAutomationCondition) ??
      this.conditionRepo;
    const existing = await automationRepo.findOne({
      where: {
        workspaceId: input.workspaceId,
        templateKey: input.templateKey,
      },
    });
    if (existing) {
      return;
    }

    const saved = await automationRepo.save(
      automationRepo.create({
        workspaceId: input.workspaceId,
        name: input.name,
        isActive: input.isActive,
        actionType: AutomationActionType.change_order_status,
        targetOrderStatusId: input.targetOrderStatusId,
        origin: AutomationOrigin.multisale_template,
        templateKey: input.templateKey,
      }),
    );

    await conditionRepo.save(
      input.conditions.map((condition, index) =>
        conditionRepo.create({
          automationId: saved.id,
          sourceType: condition.sourceType,
          sourceStatus: condition.sourceStatus,
          sortOrder: index,
          durationValue: null,
          durationUnit: null,
        }),
      ),
    );
  }
}
