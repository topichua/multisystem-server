import { DataSourceOptions } from "typeorm";
import { InitialSchema1744200000001 } from "./migrations/1744200000001-InitialSchema";
import { ConversationParticipantString1744200000002 } from "./migrations/1744200000002-ConversationParticipantString";
import { ConversationMessageEditedAt1744200000003 } from "./migrations/1744200000003-ConversationMessageEditedAt";
import { InstagramUserScopedId1744200000004 } from "./migrations/1744200000004-InstagramUserScopedId";
import { InstagramUserScopedIdPK1744200000005 } from "./migrations/1744200000005-InstagramUserScopedIdPK";
import { InstagramUserIdColumnNames1744200000006 } from "./migrations/1744200000006-InstagramUserIdColumnNames";
import { ConversationMessageReplyToId1744200000007 } from "./migrations/1744200000007-ConversationMessageReplyToId";
import { CompanyInstagramAccountId1744200000008 } from "./migrations/1744200000008-CompanyInstagramAccountId";
import { CompanyBusinessAccountIdRename1744200000009 } from "./migrations/1744200000009-CompanyBusinessAccountIdRename";
import { ConversationMessageReadAt1744200000010 } from "./migrations/1744200000010-ConversationMessageReadAt";
import { ConversationMessageReplyParentExternalId1744200000011 } from "./migrations/1744200000011-ConversationMessageReplyParentExternalId";
import { ConversationMessageExternalIdPK1744200000012 } from "./migrations/1744200000012-ConversationMessageExternalIdPK";
import { CompanyFacebookOAuthFields1744200000013 } from "./migrations/1744200000013-CompanyFacebookOAuthFields";
import { CompanyDropFacebookUserAccessToken1744200000014 } from "./migrations/1744200000014-CompanyDropFacebookUserAccessToken";
import { CompanyDropBusinessAccountId1744200000015 } from "./migrations/1744200000015-CompanyDropBusinessAccountId";
import { CompanyAccessTokenRenameLongToken1744200000016 } from "./migrations/1744200000016-CompanyAccessTokenRenameLongToken";
import { CompanyLongTokenRenameAccessToken1744200000017 } from "./migrations/1744200000017-CompanyLongTokenRenameAccessToken";
import { CompanyUserAccessTokenSplit1744200000018 } from "./migrations/1744200000018-CompanyUserAccessTokenSplit";
import { ConversationGroupDescriptionColorCreated1744200000019 } from "./migrations/1744200000019-ConversationGroupDescriptionColorCreated";
import { DropSourcesTable1744200000020 } from "./migrations/1744200000020-DropSourcesTable";
import { CompanyTableRenameToIntegration1744200000021 } from "./migrations/1744200000021-CompanyTableRenameToIntegration";
import { WorkspaceIntegrationGroupsClients1744200000022 } from "./migrations/1744200000022-WorkspaceIntegrationGroupsClients";
import { ClientsInstagramUserIdNullable1744200000023 } from "./migrations/1744200000023-ClientsInstagramUserIdNullable";
import { ProductCategories1744200000024 } from "./migrations/1744200000024-ProductCategories";
import { ProductCategoriesIntegerIds1744200000025 } from "./migrations/1744200000025-ProductCategoriesIntegerIds";
import { ProductCategoriesCreatedBySoftDelete1744200000026 } from "./migrations/1744200000026-ProductCategoriesCreatedBySoftDelete";
import { ProductCatalog1744200000027 } from "./migrations/1744200000027-ProductCatalog";
import { DropProductsCategoriesPivot1744200000028 } from "./migrations/1744200000028-DropProductsCategoriesPivot";
import { ProductMediaVariantId1744200000029 } from "./migrations/1744200000029-ProductMediaVariantId";
import { WorkspaceDefaultCurrency1744200000030 } from "./migrations/1744200000030-WorkspaceDefaultCurrency";
import { ProductVariantStatus1744200000031 } from "./migrations/1744200000031-ProductVariantStatus";
import { OrdersModule1744200000032 } from "./migrations/1744200000032-OrdersModule";
import { OrderStatusIsSystemAndDeliveryCategory1744200000034 } from "./migrations/1744200000034-OrderStatusIsSystemAndDeliveryCategory";
import { ProductType1744200000035 } from "./migrations/1744200000035-ProductType";
import { IntegrationRenameToInstagramIntegration1744200000036 } from "./migrations/1744200000036-IntegrationRenameToInstagramIntegration";
import { TelegramIntegrations1744200000037 } from "./migrations/1744200000037-TelegramIntegrations";
import { ConversationSourceTelegram1744200000038 } from "./migrations/1744200000038-ConversationSourceTelegram";
import { WorkspaceRolesAndMembers1744200000039 } from "./migrations/1744200000039-WorkspaceRolesAndMembers";
import { WorkspaceMemberIntegrationScopes1744200000040 } from "./migrations/1744200000040-WorkspaceMemberIntegrationScopes";
import { ProductMoveToWorkspaceId1744200000042 } from "./migrations/1744200000042-ProductMoveToWorkspaceId";
import { ProductMediaDropCompanyId1744200000043 } from "./migrations/1744200000043-ProductMediaDropCompanyId";
import { UploadMedia1744200000044 } from "./migrations/1744200000044-UploadMedia";
import { WorkspaceVariantCustomFields1744200000045 } from "./migrations/1744200000045-WorkspaceVariantCustomFields";
import { ProductMediaUploadMediaId1744200000046 } from "./migrations/1744200000046-ProductMediaUploadMediaId";
import { ProductVariantDropColorSize1744200000047 } from "./migrations/1744200000047-ProductVariantDropColorSize";
import { ProductVariantCustomFieldValues1744200000048 } from "./migrations/1744200000048-ProductVariantCustomFieldValues";
import { ProductDropSourceIdReferenceGroupId1744200000049 } from "./migrations/1744200000049-ProductDropSourceIdReferenceGroupId";
import { ProductDropMainImageUrl1744200000050 } from "./migrations/1744200000050-ProductDropMainImageUrl";
import { ProductVariantDropImageUrl1744200000051 } from "./migrations/1744200000051-ProductVariantDropImageUrl";
import { ProductMediaMainMediaDropUserIds1744200000052 } from "./migrations/1744200000052-ProductMediaMainMediaDropUserIds";
import { ProductMediaDropMainMedia1744200000053 } from "./migrations/1744200000053-ProductMediaDropMainMedia";
import { VariantCustomFieldOptions1744200000054 } from "./migrations/1744200000054-VariantCustomFieldOptions";
import { VariantCustomFieldOptionDropNormalizedValue1744200000055 } from "./migrations/1744200000055-VariantCustomFieldOptionDropNormalizedValue";
import { WorkspaceVariantCustomFieldDropOptionsJsonb1744200000056 } from "./migrations/1744200000056-WorkspaceVariantCustomFieldDropOptionsJsonb";
import { ProductVariantCustomFieldValueSortOrder1744200000057 } from "./migrations/1744200000057-ProductVariantCustomFieldValueSortOrder";
import { OrderEventUserId1744200000058 } from "./migrations/1744200000058-OrderEventUserId";
import { WorkspaceTemplates1744200000059 } from "./migrations/1744200000059-WorkspaceTemplates";
import { ProductSourceReferenceExternalIdVariantId1744200000060 } from "./migrations/1744200000060-ProductSourceReferenceExternalIdVariantId";
import { ProductInstagramReferences1744200000061 } from "./migrations/1744200000061-ProductInstagramReferences";
import { ProductInstagramReferenceAccountId1744200000062 } from "./migrations/1744200000062-ProductInstagramReferenceAccountId";
import { WorkspaceRolePermissionOptions1744200000063 } from "./migrations/1744200000063-WorkspaceRolePermissionOptions";
import { WorkspaceRolePermissionOptionLists1744200000064 } from "./migrations/1744200000064-WorkspaceRolePermissionOptionLists";
import { WorkspaceRoleIntegrationGrants1744200000065 } from "./migrations/1744200000065-WorkspaceRoleIntegrationGrants";
import { WorkspaceRoleIntegrationGrantPermissions1744200000066 } from "./migrations/1744200000066-WorkspaceRoleIntegrationGrantPermissions";
import { WorkspaceRoleIntegrationGrantAssignResponsibility1744200000067 } from "./migrations/1744200000067-WorkspaceRoleIntegrationGrantAssignResponsibility";
import { WorkspaceMemberCanBeAssignedToChat1744200000068 } from "./migrations/1744200000068-WorkspaceMemberCanBeAssignedToChat";
import { UserAvatarSrcWorkspaceMemberColor1744200000069 } from "./migrations/1744200000069-UserAvatarSrcWorkspaceMemberColor";
import { WorkspaceMemberUpdatedAt1744200000070 } from "./migrations/1744200000070-WorkspaceMemberUpdatedAt";
import { ConversationResponsibleMember1744200000071 } from "./migrations/1744200000071-ConversationResponsibleMember";
import { ProductSuggestions1744200000072 } from "./migrations/1744200000072-ProductSuggestions";
import { WebhookEvents1744200000073 } from "./migrations/1744200000073-WebhookEvents";
import { WorkspaceRoleDescriptionColor1744200000074 } from "./migrations/1744200000074-WorkspaceRoleDescriptionColor";
import { UserAvatarCloudflareImageId1744200000075 } from "./migrations/1744200000075-UserAvatarCloudflareImageId";
import { NovaPoshtaIntegrations1744200000076 } from "./migrations/1744200000076-NovaPoshtaIntegrations";
import { NovaPoshtaIntegrationSenderSettings1744200000078 } from "./migrations/1744200000078-NovaPoshtaIntegrationSenderSettings";
import { OrderDeliveryInfoAddressToStreetFields1744200000079 } from "./migrations/1744200000079-OrderDeliveryInfoAddressToStreetFields";
import { ProductShippingFields1744200000080 } from "./migrations/1744200000080-ProductShippingFields";
import { OrderDeliveryInfoProviderId1744200000081 } from "./migrations/1744200000081-OrderDeliveryInfoProviderId";
import { ConversationWorkspaceId1744200000082 } from "./migrations/1744200000082-ConversationWorkspaceId";
import { UserPhone1744200000083 } from "./migrations/1744200000083-UserPhone";
import { RegistrationTokens1744200000084 } from "./migrations/1744200000084-RegistrationTokens";
import { InventoryManagement1744200000085 } from "./migrations/1744200000085-InventoryManagement";
import { WorkspaceInventoryMode1744200000086 } from "./migrations/1744200000086-WorkspaceInventoryMode";
import { InventoryReservations1744200000087 } from "./migrations/1744200000087-InventoryReservations";
import { OrderDeliveryInfoStatusFields1744200000088 } from "./migrations/1744200000088-OrderDeliveryInfoStatusFields";
import { OrderDeliveryRefOnOrder1744200000089 } from "./migrations/1744200000089-OrderDeliveryRefOnOrder";
import { OrderDeliveryInfoCashOnDelivery1744200000090 } from "./migrations/1744200000090-OrderDeliveryInfoCashOnDelivery";
import { NovaPoshtaIntegrationsMultiplePerWorkspace1744200000091 } from "./migrations/1744200000091-NovaPoshtaIntegrationsMultiplePerWorkspace";
import { ClientsTelegramUserId1744200000092 } from "./migrations/1744200000092-ClientsTelegramUserId";
import { ClientsDropDeliveryInfo1744200000093 } from "./migrations/1744200000093-ClientsDropDeliveryInfo";
import { ClientLinks1744200000094 } from "./migrations/1744200000094-ClientLinks";
import { WorkspaceDropInventoryMode1744200000095 } from "./migrations/1744200000095-WorkspaceDropInventoryMode";
import { StockEngine1744200000096 } from "./migrations/1744200000096-StockEngine";
import { StockMovementReasonText1744200000097 } from "./migrations/1744200000097-StockMovementReasonText";
import { DropWarehouses1744200000098 } from "./migrations/1744200000098-DropWarehouses";
import { DropProductDraftDeleteTrigger1744200000099 } from "./migrations/1744200000099-DropProductDraftDeleteTrigger";
import { StockMovementIntegerId1744200000100 } from "./migrations/1744200000100-StockMovementIntegerId";
import { ProductMediaWorkspaceId1744200000101 } from "./migrations/1744200000101-ProductMediaWorkspaceId";
import { TelegramIntegrationListenerLocks1744200000102 } from "./migrations/1744200000102-TelegramIntegrationListenerLocks";
import { ConversationGroupSystemStatuses1744200000103 } from "./migrations/1744200000103-ConversationGroupSystemStatuses";
import { RestoreConversationGroupSystemDefaults1744200000104 } from "./migrations/1744200000104-RestoreConversationGroupSystemDefaults";
import { WorkspaceRoleIntegrationGrantCanTakeChat1744200000105 } from "./migrations/1744200000105-WorkspaceRoleIntegrationGrantCanTakeChat";
import { RemoveConversationManagerId1744200000106 } from "./migrations/1744200000106-RemoveConversationManagerId";
import { SocialUsersWorkspaceId1744200000107 } from "./migrations/1744200000107-SocialUsersWorkspaceId";
import { TelegramUsersPhone1744200000109 } from "./migrations/1744200000109-TelegramUsersPhone";
import { OrderDeliveryStatusWaybillCreated1744200000110 } from "./migrations/1744200000110-OrderDeliveryStatusWaybillCreated";
import { DeliveryStatusFailedAndNovaPoshtaOrderStatusMapping1744200000111 } from "./migrations/1744200000111-DeliveryStatusFailedAndNovaPoshtaOrderStatusMapping";
import { SeedOrderStatusesOnWorkspaceCreate1744200000112 } from "./migrations/1744200000112-SeedOrderStatusesOnWorkspaceCreate";
import { OrderCompositePrimaryKey1744200000113 } from "./migrations/1744200000113-OrderCompositePrimaryKey";
import { ConversationMessageV2Columns1744200000114 } from "./migrations/1744200000114-ConversationMessageV2Columns";
import { WorkspaceLanguage1744200000115 } from "./migrations/1744200000115-WorkspaceLanguage";
import { OrderSourceMobile1744200000116 } from "./migrations/1744200000116-OrderSourceMobile";
import { OrderDiscounts1744200000117 } from "./migrations/1744200000117-OrderDiscounts";
import { WorkspaceRoleMaxOrderDiscountPercentage1744200000118 } from "./migrations/1744200000118-WorkspaceRoleMaxOrderDiscountPercentage";
import { ProductSuggestionReasonType1744200000119 } from "./migrations/1744200000119-ProductSuggestionReasonType";
import { StockSupplies1744200000120 } from "./migrations/1744200000120-StockSupplies";
import { DropStockSupplyItems1744200000121 } from "./migrations/1744200000121-DropStockSupplyItems";
import { ClientWishlistItems1744200000122 } from "./migrations/1744200000122-ClientWishlistItems";
import { PasswordResetTokens1744200000123 } from "./migrations/1744200000123-PasswordResetTokens";
import { BillingInfrastructure1744200000124 } from "./migrations/1744200000124-BillingInfrastructure";
import { InvoiceMonopayFields1744200000125 } from "./migrations/1744200000125-InvoiceMonopayFields";
import { PlanTemplatesTestPricing1744200000126 } from "./migrations/1744200000126-PlanTemplatesTestPricing";
import { ConversationGroupSpam1744200000127 } from "./migrations/1744200000127-ConversationGroupSpam";
import { BillingCreditPurchases1744200000128 } from "./migrations/1744200000128-BillingCreditPurchases";
import { VariantStockReservations1744200000129 } from "./migrations/1744200000129-VariantStockReservations";
import { PaymentIntegrations1744200000130 } from "./migrations/1744200000130-PaymentIntegrations";
import { ManualPaymentTransactions1744200000131 } from "./migrations/1744200000131-ManualPaymentTransactions";
import { ManualPaymentMethods1744200000132 } from "./migrations/1744200000132-ManualPaymentMethods";
import { OrderDeliveryInfoStatusCodeAt1744200000133 } from "./migrations/1744200000133-OrderDeliveryInfoStatusCodeAt";
import { OrderStatusAutomations1744200000134 } from "./migrations/1744200000134-OrderStatusAutomations";
import { OrderStatusSystemStatusesOnly1744200000135 } from "./migrations/1744200000135-OrderStatusSystemStatusesOnly";
import { OrderStatusAutomationConditions1744200000136 } from "./migrations/1744200000136-OrderStatusAutomationConditions";
import { OrderStatusAutomationConditionDuration1744200000137 } from "./migrations/1744200000137-OrderStatusAutomationConditionDuration";
import { OrdersIntegrationId1744200000138 } from "./migrations/1744200000138-OrdersIntegrationId";
import { NovaPoshtaCodCommissionPayer1744200000139 } from "./migrations/1744200000139-NovaPoshtaCodCommissionPayer";
import { NovaPoshtaDefaultParcelSettings1744200000140 } from "./migrations/1744200000140-NovaPoshtaDefaultParcelSettings";
import { WorkspaceWishlistEnabled1744200000141 } from "./migrations/1744200000141-WorkspaceWishlistEnabled";
import { NovaPoshtaDefaultDeliveryDescriptionAndEstimatedPrice1744200000142 } from "./migrations/1744200000142-NovaPoshtaDefaultDeliveryDescriptionAndEstimatedPrice";
import { OrderDeliveryInfoPayerTypeAndDeliveryPrice1744200000143 } from "./migrations/1744200000143-OrderDeliveryInfoPayerTypeAndDeliveryPrice";
import { OrderStatusAutomationConditionType1744200000144 } from "./migrations/1744200000144-OrderStatusAutomationConditionType";
import { NovaPoshtaDropOrderStatusMapping1744200000145 } from "./migrations/1744200000145-NovaPoshtaDropOrderStatusMapping";
import { NovaPoshtaIntegrationDeliveryType1744200000146 } from "./migrations/1744200000146-NovaPoshtaIntegrationDeliveryType";
import { OrderDeliveryInfoSyncedFromTrackingManually1744200000147 } from "./migrations/1744200000147-OrderDeliveryInfoSyncedFromTrackingManually";
import { ConversationCreatedAt1744200000148 } from "./migrations/1744200000148-ConversationCreatedAt";
import { PaymentTransactionSourceOnlinePayment1744200000149 } from "./migrations/1744200000149-PaymentTransactionSourceOnlinePayment";
import { BackfillPendingOnlinePaymentTransactions1744200000150 } from "./migrations/1744200000150-BackfillPendingOnlinePaymentTransactions";
import { BackfillConversationCreatedEvents1744200000151 } from "./migrations/1744200000151-BackfillConversationCreatedEvents";
import { WorkspaceMemberWorkStatus1744200000152 } from "./migrations/1744200000152-WorkspaceMemberWorkStatus";
import { DropWorkspaceMemberCanBeAssignedToChat1744200000153 } from "./migrations/1744200000153-DropWorkspaceMemberCanBeAssignedToChat";
import { ProductPermissionsAndReferenceGrants1744200000154 } from "./migrations/1744200000154-ProductPermissionsAndReferenceGrants";
import { RedesignOrderPermissions1744200000155 } from "./migrations/1744200000155-RedesignOrderPermissions";
import { WorkspaceManagementPermissions1744200000156 } from "./migrations/1744200000156-WorkspaceManagementPermissions";
import { InstagramOAuthPendingSessions1744200000157 } from "./migrations/1744200000157-InstagramOAuthPendingSessions";
import { InstagramOAuthPendingPollStatus1744200000158 } from "./migrations/1744200000158-InstagramOAuthPendingPollStatus";
import { InstagramIntegrationWorkspacePageUnique1744200000159 } from "./migrations/1744200000159-InstagramIntegrationWorkspacePageUnique";
import { OrderRefunds1744200000160 } from "./migrations/1744200000160-OrderRefunds";
import { OrderDeliveryInfoNovaPoshtaPayment1744200000161 } from "./migrations/1744200000161-OrderDeliveryInfoNovaPoshtaPayment";
import { VariantCustomFieldArchivedAt1744200000162 } from "./migrations/1744200000162-VariantCustomFieldArchivedAt";
import { DeletePackedShippedOrderStatuses1744200000163 } from "./migrations/1744200000163-DeletePackedShippedOrderStatuses";
import { OrderItemsProductVariantOnDeleteSetNull1744200000164 } from "./migrations/1744200000164-OrderItemsProductVariantOnDeleteSetNull";
import { TikTokIntegrations1744200000165 } from "./migrations/1744200000165-TikTokIntegrations";
import { TikTokOAuthPendingSessions1744200000166 } from "./migrations/1744200000166-TikTokOAuthPendingSessions";
import { TikTokOAuthPendingCodeVerifier1744200000167 } from "./migrations/1744200000167-TikTokOAuthPendingCodeVerifier";
import { StockSupplyPendingStatus1744200000168 } from "./migrations/1744200000168-StockSupplyPendingStatus";
import { StockSupplyName1744200000169 } from "./migrations/1744200000169-StockSupplyName";
import { WorkspaceVariantCustomFieldDisplayName1744200000170 } from "./migrations/1744200000170-WorkspaceVariantCustomFieldDisplayName";
import { ClientsNote1744200000171 } from "./migrations/1744200000171-ClientsNote";
import { InstagramSynchronizations1744200000172 } from "./migrations/1744200000172-InstagramSynchronizations";
import { ClientsBlocked1744200000173 } from "./migrations/1744200000173-ClientsBlocked";
import { ChatAutoDistribution1744200000174 } from "./migrations/1744200000174-ChatAutoDistribution";
import { ChatAutoDistributionLogs1744200000175 } from "./migrations/1744200000175-ChatAutoDistributionLogs";
import { ProductExports1744200000176 } from "./migrations/1744200000176-ProductExports";
import { WorkspaceExportJobs1744200000177 } from "./migrations/1744200000177-WorkspaceExportJobs";
import { VariantCustomFieldAuditUsers1744200000178 } from "./migrations/1744200000178-VariantCustomFieldAuditUsers";
import { ProductAndClientIdStart10001744200000179 } from "./migrations/1744200000179-ProductAndClientIdStart1000";
import { CollapsePaymentPermissionsToOrders1744200000180 } from "./migrations/1744200000180-CollapsePaymentPermissionsToOrders";
import { ConversationWorkspaceLocalIds1744200000181 } from "./migrations/1744200000181-ConversationWorkspaceLocalIds";
import { AutomationConditionOperator1744200000182 } from "./migrations/1744200000182-AutomationConditionOperator";
import { AutomationOrderStatusSource1744200000183 } from "./migrations/1744200000183-AutomationOrderStatusSource";
import { AutomationChangeConversationGroup1744200000184 } from "./migrations/1744200000184-AutomationChangeConversationGroup";
import { WorkspaceTemplateType1744200000185 } from "./migrations/1744200000185-WorkspaceTemplateType";
import { WorkspaceWorkSchedule1744200000186 } from "./migrations/1744200000186-WorkspaceWorkSchedule";
import { AutomationSendMessage1744200000187 } from "./migrations/1744200000187-AutomationSendMessage";
import { ConversationFollowUps1744200000188 } from "./migrations/1744200000188-ConversationFollowUps";
import { WishlistAnalyticsIndexes1744200000189 } from "./migrations/1744200000189-WishlistAnalyticsIndexes";
import { WorkspaceTemplateIsActive1744200000190 } from "./migrations/1744200000190-WorkspaceTemplateIsActive";
import { InstagramLoginOAuth1744200000191 } from "./migrations/1744200000191-InstagramLoginOAuth";
import { ConversationMessageSocialMediaId1744200000192 } from "./migrations/1744200000192-ConversationMessageSocialMediaId";
import { ConversationExternalIdNullable1744200000193 } from "./migrations/1744200000193-ConversationExternalIdNullable";
import { ConversationMessageCommentId1744200000194 } from "./migrations/1744200000194-ConversationMessageCommentId";
import { RegistrationTokenPhone1744200000195 } from "./migrations/1744200000195-RegistrationTokenPhone";
import { VariantCustomFieldGroups1744200000196 } from "./migrations/1744200000196-VariantCustomFieldGroups";
import { TelegramUsers1744200000077 } from "./migrations/1744200000077-TelegramUsers";
import {
  Client,
  ClientLink,
  ClientWishlistItem,
  InstagramIntegration,
  InstagramSynchronization,
  InstagramOAuthPendingSession,
  TikTokIntegration,
  ChatAutoDistributionLog,
  TikTokOAuthState,
  TikTokOAuthPendingSession,
  Conversation,
  ConversationEvent,
  ConversationFollowUp,
  ConversationGroup,
  ConversationMessage,
  InstagramUser,
  TelegramUser,
  Order,
  OrderDeliveryInfo,
  OrderEvent,
  OrderItem,
  OrderStatus,
  Product,
  ProductCategory,
  ProductExport,
  ProductMedia,
  ProductInstagramReference,
  ProductSuggestion,
  ProductVariant,
  ProductVariantCustomFieldValue,
  UploadMedia,
  WorkspaceExportJob,
  WorkspaceVariantCustomField,
  WorkspaceVariantCustomFieldGroup,
  WorkspaceVariantCustomFieldOption,
  TelegramIntegration,
  TelegramIntegrationLock,
  User,
  Workspace,
  WorkspaceInvitation,
  WorkspaceMember,
  WorkspaceRole,
  WorkspaceRoleIntegrationGrant,
  WorkspaceRoleProductReferenceGrant,
  WebhookEvent,
  NovaPoshtaIntegration,
  RegistrationToken,
  PasswordResetToken,
  VariantStock,
  StockMovement,
  StockSupply,
  StockSupplyItem,
  WorkspaceEntitlements,
  PlanTemplate,
  WorkspaceSubscription,
  SubscriptionChange,
  Invoice,
  BillingCreditPricing,
  PaymentIntegration,
  PaymentRequest,
  PaymentTransaction,
  ManualPaymentMethod,
  OrderRefund,
  OrderStatusAutomation,
  OrderStatusAutomationCondition,
  OrderStatusAutomationExecution,
  OrderStatusAutomationScheduledJob,
} from "./entities";
import { WorkspaceTemplate } from "../workspace-templates/workspace-template.entity";

export type DatabaseEnv = {
  DATABASE_URL?: string;
  DB_HOST?: string;
  DB_PORT?: string;
  DB_USERNAME?: string;
  DB_PASSWORD?: string;
  DB_NAME?: string;
  DB_LOGGING?: string;
  DB_SSL?: string;
  NODE_ENV?: string;
};

function resolvePostgresSsl(
  env: DatabaseEnv,
  url?: string,
  host?: string,
): false | { rejectUnauthorized: boolean } {
  const flag = env.DB_SSL?.trim().toLowerCase();
  if (flag === "false" || flag === "0" || flag === "off") {
    return false;
  }
  if (flag === "true" || flag === "1" || flag === "on") {
    return { rejectUnauthorized: false };
  }
  if (env.NODE_ENV === "production") {
    return { rejectUnauthorized: false };
  }
  if (url) {
    try {
      const parsed = new URL(url);
      const sslmode = parsed.searchParams.get("sslmode")?.toLowerCase();
      if (sslmode === "require" || sslmode === "verify-full") {
        return { rejectUnauthorized: false };
      }
      if (parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") {
        return { rejectUnauthorized: false };
      }
    } catch {
      /* not a URL */
    }
  }
  const h = host?.trim();
  if (h && h !== "localhost" && h !== "127.0.0.1") {
    return { rejectUnauthorized: false };
  }
  return false;
}

const entities = [
  User,
  Workspace,
  WorkspaceRole,
  WorkspaceRoleIntegrationGrant,
  WorkspaceRoleProductReferenceGrant,
  WorkspaceMember,
  WorkspaceInvitation,
  InstagramIntegration,
  InstagramSynchronization,
  InstagramOAuthPendingSession,
  TikTokIntegration,
  TikTokOAuthState,
  TikTokOAuthPendingSession,
  TelegramIntegration,
  TelegramIntegrationLock,
  NovaPoshtaIntegration,
  InstagramUser,
  TelegramUser,
  Client,
  ClientLink,
  ClientWishlistItem,
  ConversationGroup,
  Conversation,
  ConversationEvent,
  ConversationFollowUp,
  ChatAutoDistributionLog,
  ConversationMessage,
  ProductCategory,
  Product,
  ProductExport,
  WorkspaceExportJob,
  ProductVariant,
  ProductVariantCustomFieldValue,
  ProductMedia,
  ProductInstagramReference,
  ProductSuggestion,
  UploadMedia,
  WorkspaceVariantCustomField,
  WorkspaceVariantCustomFieldGroup,
  WorkspaceVariantCustomFieldOption,
  WorkspaceTemplate,
  OrderStatus,
  Order,
  OrderItem,
  OrderDeliveryInfo,
  OrderEvent,
  WebhookEvent,
  RegistrationToken,
  PasswordResetToken,
  VariantStock,
  StockMovement,
  StockSupply,
  StockSupplyItem,
  WorkspaceEntitlements,
  PlanTemplate,
  WorkspaceSubscription,
  SubscriptionChange,
  Invoice,
  BillingCreditPricing,
  PaymentIntegration,
  PaymentRequest,
  PaymentTransaction,
  ManualPaymentMethod,
  OrderRefund,
  OrderStatusAutomation,
  OrderStatusAutomationCondition,
  OrderStatusAutomationExecution,
  OrderStatusAutomationScheduledJob,
];

function baseOptions(env: DatabaseEnv) {
  const logging = env.DB_LOGGING === "true";
  const url = env.DATABASE_URL?.trim();
  if (url) {
    const ssl = resolvePostgresSsl(env, url);
    return {
      type: "postgres" as const,
      url,
      ...(ssl ? { ssl } : {}),
      entities,
      synchronize: false,
      logging,
    };
  }
  const host = env.DB_HOST ?? "localhost";
  const ssl = resolvePostgresSsl(env, undefined, host);
  return {
    type: "postgres" as const,
    host,
    port: parseInt(env.DB_PORT ?? "5432", 10),
    username: env.DB_USERNAME ?? "postgres",
    password: env.DB_PASSWORD ?? "postgres",
    database: env.DB_NAME ?? "multisystem",
    ...(ssl ? { ssl } : {}),
    entities,
    synchronize: false,
    logging,
  };
}

/** Options for Nest `TypeOrmModule` (no migrations). */
export function getTypeOrmModuleOptions(env: DatabaseEnv) {
  return baseOptions(env);
}

/** Full `DataSource` options including migrations (CLI). */
export function getDataSourceOptions(env: DatabaseEnv): DataSourceOptions {
  return {
    ...baseOptions(env),
    migrationsTransactionMode: "each",
    migrations: [
      InitialSchema1744200000001,
      ConversationParticipantString1744200000002,
      ConversationMessageEditedAt1744200000003,
      InstagramUserScopedId1744200000004,
      InstagramUserScopedIdPK1744200000005,
      InstagramUserIdColumnNames1744200000006,
      ConversationMessageReplyToId1744200000007,
      CompanyInstagramAccountId1744200000008,
      CompanyBusinessAccountIdRename1744200000009,
      ConversationMessageReadAt1744200000010,
      ConversationMessageReplyParentExternalId1744200000011,
      ConversationMessageExternalIdPK1744200000012,
      CompanyFacebookOAuthFields1744200000013,
      CompanyDropFacebookUserAccessToken1744200000014,
      CompanyDropBusinessAccountId1744200000015,
      CompanyAccessTokenRenameLongToken1744200000016,
      CompanyLongTokenRenameAccessToken1744200000017,
      CompanyUserAccessTokenSplit1744200000018,
      ConversationGroupDescriptionColorCreated1744200000019,
      DropSourcesTable1744200000020,
      CompanyTableRenameToIntegration1744200000021,
      WorkspaceIntegrationGroupsClients1744200000022,
      ClientsInstagramUserIdNullable1744200000023,
      ProductCategories1744200000024,
      ProductCategoriesIntegerIds1744200000025,
      ProductCategoriesCreatedBySoftDelete1744200000026,
      ProductCatalog1744200000027,
      DropProductsCategoriesPivot1744200000028,
      ProductMediaVariantId1744200000029,
      WorkspaceDefaultCurrency1744200000030,
      ProductVariantStatus1744200000031,
      OrdersModule1744200000032,
      OrderStatusIsSystemAndDeliveryCategory1744200000034,
      ProductType1744200000035,
      IntegrationRenameToInstagramIntegration1744200000036,
      TelegramIntegrations1744200000037,
      ConversationSourceTelegram1744200000038,
      WorkspaceRolesAndMembers1744200000039,
      WorkspaceMemberIntegrationScopes1744200000040,
      ProductMoveToWorkspaceId1744200000042,
      ProductMediaDropCompanyId1744200000043,
      UploadMedia1744200000044,
      WorkspaceVariantCustomFields1744200000045,
      ProductMediaUploadMediaId1744200000046,
      ProductVariantDropColorSize1744200000047,
      ProductVariantCustomFieldValues1744200000048,
      ProductDropSourceIdReferenceGroupId1744200000049,
      ProductDropMainImageUrl1744200000050,
      ProductVariantDropImageUrl1744200000051,
      ProductMediaMainMediaDropUserIds1744200000052,
      ProductMediaDropMainMedia1744200000053,
      VariantCustomFieldOptions1744200000054,
      VariantCustomFieldOptionDropNormalizedValue1744200000055,
      WorkspaceVariantCustomFieldDropOptionsJsonb1744200000056,
      ProductVariantCustomFieldValueSortOrder1744200000057,
      OrderEventUserId1744200000058,
      WorkspaceTemplates1744200000059,
      ProductSourceReferenceExternalIdVariantId1744200000060,
      ProductInstagramReferences1744200000061,
      ProductInstagramReferenceAccountId1744200000062,
      WorkspaceRolePermissionOptions1744200000063,
      WorkspaceRolePermissionOptionLists1744200000064,
      WorkspaceRoleIntegrationGrants1744200000065,
      WorkspaceRoleIntegrationGrantPermissions1744200000066,
      WorkspaceRoleIntegrationGrantAssignResponsibility1744200000067,
      WorkspaceMemberCanBeAssignedToChat1744200000068,
      UserAvatarSrcWorkspaceMemberColor1744200000069,
      WorkspaceMemberUpdatedAt1744200000070,
      ConversationResponsibleMember1744200000071,
      ProductSuggestions1744200000072,
      WebhookEvents1744200000073,
      WorkspaceRoleDescriptionColor1744200000074,
      UserAvatarCloudflareImageId1744200000075,
      NovaPoshtaIntegrations1744200000076,
      TelegramUsers1744200000077,
      NovaPoshtaIntegrationSenderSettings1744200000078,
      OrderDeliveryInfoAddressToStreetFields1744200000079,
      ProductShippingFields1744200000080,
      OrderDeliveryInfoProviderId1744200000081,
      ConversationWorkspaceId1744200000082,
      UserPhone1744200000083,
      RegistrationTokens1744200000084,
      InventoryManagement1744200000085,
      WorkspaceInventoryMode1744200000086,
      InventoryReservations1744200000087,
      OrderDeliveryInfoStatusFields1744200000088,
      OrderDeliveryRefOnOrder1744200000089,
      OrderDeliveryInfoCashOnDelivery1744200000090,
      NovaPoshtaIntegrationsMultiplePerWorkspace1744200000091,
      ClientsTelegramUserId1744200000092,
      ClientsDropDeliveryInfo1744200000093,
      ClientLinks1744200000094,
      WorkspaceDropInventoryMode1744200000095,
      StockEngine1744200000096,
      StockMovementReasonText1744200000097,
      DropWarehouses1744200000098,
      DropProductDraftDeleteTrigger1744200000099,
      StockMovementIntegerId1744200000100,
      ProductMediaWorkspaceId1744200000101,
      TelegramIntegrationListenerLocks1744200000102,
      ConversationGroupSystemStatuses1744200000103,
      RestoreConversationGroupSystemDefaults1744200000104,
      WorkspaceRoleIntegrationGrantCanTakeChat1744200000105,
      RemoveConversationManagerId1744200000106,
      SocialUsersWorkspaceId1744200000107,
      TelegramUsersPhone1744200000109,
      OrderDeliveryStatusWaybillCreated1744200000110,
      DeliveryStatusFailedAndNovaPoshtaOrderStatusMapping1744200000111,
      SeedOrderStatusesOnWorkspaceCreate1744200000112,
      OrderCompositePrimaryKey1744200000113,
      ConversationMessageV2Columns1744200000114,
      WorkspaceLanguage1744200000115,
      OrderSourceMobile1744200000116,
      OrderDiscounts1744200000117,
      WorkspaceRoleMaxOrderDiscountPercentage1744200000118,
      ProductSuggestionReasonType1744200000119,
      StockSupplies1744200000120,
      DropStockSupplyItems1744200000121,
      ClientWishlistItems1744200000122,
      PasswordResetTokens1744200000123,
      BillingInfrastructure1744200000124,
      InvoiceMonopayFields1744200000125,
      PlanTemplatesTestPricing1744200000126,
      ConversationGroupSpam1744200000127,
      BillingCreditPurchases1744200000128,
      VariantStockReservations1744200000129,
      PaymentIntegrations1744200000130,
      ManualPaymentTransactions1744200000131,
      ManualPaymentMethods1744200000132,
      OrderDeliveryInfoStatusCodeAt1744200000133,
      OrderStatusAutomations1744200000134,
      OrderStatusSystemStatusesOnly1744200000135,
      OrderStatusAutomationConditions1744200000136,
      OrderStatusAutomationConditionDuration1744200000137,
      OrdersIntegrationId1744200000138,
      NovaPoshtaCodCommissionPayer1744200000139,
      NovaPoshtaDefaultParcelSettings1744200000140,
      WorkspaceWishlistEnabled1744200000141,
      NovaPoshtaDefaultDeliveryDescriptionAndEstimatedPrice1744200000142,
      OrderDeliveryInfoPayerTypeAndDeliveryPrice1744200000143,
      OrderStatusAutomationConditionType1744200000144,
      NovaPoshtaDropOrderStatusMapping1744200000145,
      NovaPoshtaIntegrationDeliveryType1744200000146,
      OrderDeliveryInfoSyncedFromTrackingManually1744200000147,
      ConversationCreatedAt1744200000148,
      PaymentTransactionSourceOnlinePayment1744200000149,
      BackfillPendingOnlinePaymentTransactions1744200000150,
      BackfillConversationCreatedEvents1744200000151,
      WorkspaceMemberWorkStatus1744200000152,
      DropWorkspaceMemberCanBeAssignedToChat1744200000153,
      ProductPermissionsAndReferenceGrants1744200000154,
      RedesignOrderPermissions1744200000155,
      WorkspaceManagementPermissions1744200000156,
      InstagramOAuthPendingSessions1744200000157,
      InstagramOAuthPendingPollStatus1744200000158,
      InstagramIntegrationWorkspacePageUnique1744200000159,
      OrderRefunds1744200000160,
      OrderDeliveryInfoNovaPoshtaPayment1744200000161,
      VariantCustomFieldArchivedAt1744200000162,
      DeletePackedShippedOrderStatuses1744200000163,
      OrderItemsProductVariantOnDeleteSetNull1744200000164,
      TikTokIntegrations1744200000165,
      TikTokOAuthPendingSessions1744200000166,
      TikTokOAuthPendingCodeVerifier1744200000167,
      StockSupplyPendingStatus1744200000168,
      StockSupplyName1744200000169,
      WorkspaceVariantCustomFieldDisplayName1744200000170,
      ClientsNote1744200000171,
      InstagramSynchronizations1744200000172,
      ClientsBlocked1744200000173,
      ChatAutoDistribution1744200000174,
      ChatAutoDistributionLogs1744200000175,
      ProductExports1744200000176,
      WorkspaceExportJobs1744200000177,
      VariantCustomFieldAuditUsers1744200000178,
      ProductAndClientIdStart10001744200000179,
      CollapsePaymentPermissionsToOrders1744200000180,
      ConversationWorkspaceLocalIds1744200000181,
      AutomationConditionOperator1744200000182,
      AutomationOrderStatusSource1744200000183,
      AutomationChangeConversationGroup1744200000184,
      WorkspaceTemplateType1744200000185,
      WorkspaceWorkSchedule1744200000186,
      AutomationSendMessage1744200000187,
      ConversationFollowUps1744200000188,
      WishlistAnalyticsIndexes1744200000189,
      WorkspaceTemplateIsActive1744200000190,
      InstagramLoginOAuth1744200000191,
      ConversationMessageSocialMediaId1744200000192,
      ConversationExternalIdNullable1744200000193,
      ConversationMessageCommentId1744200000194,
      RegistrationTokenPhone1744200000195,
      VariantCustomFieldGroups1744200000196,
    ],
  };
}
