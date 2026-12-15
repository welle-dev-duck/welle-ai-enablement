/** Generated from backend OpenAPI; run pnpm api:generate. */
import { z } from "zod";
export const ApiErrorResponseDtoSchema = z.object({
  code: z
    .union([
      z.literal("REQUEST_INVALID"),
      z.literal("AUTH_REQUIRED"),
      z.literal("ACCESS_DENIED"),
      z.literal("RESOURCE_NOT_FOUND"),
      z.literal("RESOURCE_GONE"),
      z.literal("RESOURCE_CONFLICT"),
      z.literal("UPLOAD_TOO_LARGE"),
      z.literal("RATE_LIMITED"),
      z.literal("SERVICE_UNAVAILABLE"),
      z.literal("INTERNAL_ERROR"),
    ])
    .optional(),
  error: z.string().optional(),
  message: z.union([z.string(), z.array(z.string())]),
  statusCode: z.number(),
});
export const ArchiveDtoSchema = z.object({
  archived: z.boolean(),
  version: z.number().int().min(1),
});
export const QuoteLineDtoSchema = z.object({
  confirmed: z.boolean(),
  description: z.string().max(2000),
  id: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid(),
  internalNotes: z.string().max(2000),
  previousQuantity: z.number().nullable().optional(),
  previousUnitPrice: z.number().nullable().optional(),
  quantity: z.number().min(0).max(10000000).nullable(),
  specification: z.string().max(2000),
  unit: z.string().max(40),
  unitPrice: z.number().min(0).max(10000000).nullable(),
  vatRate: z.number().min(0).max(100).multipleOf(0.01),
});
export const BasisEvidenceResponseDtoSchema = z.object({
  id: z.string(),
  lines: z.array(QuoteLineDtoSchema),
  title: z.string(),
  version: z.number(),
});
export const BatchDtoSchema = z.object({
  course: z.union([
    z.literal("llm-fundamentals"),
    z.literal("ai-engineering-crash-course"),
  ]),
  disabled: z.boolean(),
  link: z.string(),
  orderId: z.string(),
  quantity: z.number(),
  remaining: z.number(),
});
export const BrandingLogoUploadDtoSchema = z.object({
  content_type: z.union([
    z.literal("image/jpeg"),
    z.literal("image/png"),
    z.literal("image/webp"),
  ]),
});
export const BrandingPreviewDtoSchema = z.object({
  accent_color: z.string().regex(new RegExp("^#[0-9a-fA-F]{6}$")),
  company_details: z.string().max(2000),
  default_terms: z.string().max(4000).optional(),
  document_layout: z
    .union([
      z.literal("classic"),
      z.literal("studio"),
      z.literal("blueprint"),
      z.literal("editorial"),
    ])
    .optional(),
  document_locale: z.union([z.literal("hu")]).optional(),
  footer_text: z.string().max(2000),
  logo_upload_intent_id: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .nullable()
    .optional(),
  primary_color: z.string().regex(new RegExp("^#[0-9a-fA-F]{6}$")),
  quoteId: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .optional(),
  text_color: z.string().regex(new RegExp("^#[0-9a-fA-F]{6}$")),
});
export const BrandingResponseDtoSchema = z.object({
  accent_color: z.string(),
  company_details: z.string(),
  default_terms: z.string(),
  default_vat_rate: z.number().nullable(),
  document_layout: z.union([
    z.literal("classic"),
    z.literal("studio"),
    z.literal("blueprint"),
    z.literal("editorial"),
  ]),
  document_locale: z.string(),
  footer_text: z.string(),
  logo_url: z.string().nullable(),
  logo_url_expires_at: z.string().datetime({ offset: true }).nullable(),
  primary_color: z.string(),
  text_color: z.string(),
});
export const BulkEntryDtoSchema = z.object({
  id: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid(),
  version: z.number().int().min(1),
});
export const BulkArchiveDtoSchema = z.object({
  archived: z.boolean(),
  entries: z.array(BulkEntryDtoSchema).min(1),
});
export const BulkMutationResponseDtoSchema = z.object({
  affectedCount: z.number(),
});
export const BulkSelectionDtoSchema = z.object({
  entries: z.array(BulkEntryDtoSchema).min(1),
});
export const BusinessContactResponseDtoSchema = z.object({
  address: z.string(),
  city: z.string(),
  country: z.string(),
  email: z.string(),
  name: z.string(),
  phone: z.string(),
  postalCode: z.string(),
});
export const CaptureIntentResponseDtoSchema = z.object({
  credential: z.string(),
  id: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid(),
  language: z.union([z.literal("de"), z.literal("en")]),
});
export const CheckoutDtoSchema = z.object({
  course: z.union([
    z.literal("llm-fundamentals"),
    z.literal("ai-engineering-crash-course"),
  ]),
  requestId: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid(),
});
export const ClaimPreviewDtoSchema = z.object({
  available: z.boolean(),
  course: z.union([
    z.literal("llm-fundamentals"),
    z.literal("ai-engineering-crash-course"),
  ]),
  owned: z.boolean(),
});
export const CommercialLineResponseDtoSchema = z.object({
  description: z.string(),
  quantity: z.number().nullable(),
  specification: z.string(),
  unit: z.string(),
  unitPrice: z.number().nullable(),
  vatRate: z.number(),
});
export const CourseAccessDtoSchema = z.object({
  course: z.union([
    z.literal("llm-fundamentals"),
    z.literal("ai-engineering-crash-course"),
  ]),
});
export const CourseSummaryDtoSchema = z.object({
  chapters: z.array(z.string()),
  description: z.string(),
  level: z.string(),
  price: z.number(),
  slug: z.union([
    z.literal("llm-fundamentals"),
    z.literal("ai-engineering-crash-course"),
  ]),
  title: z.string(),
});
export const CreateInquiryDtoSchema = z.object({
  email: z.string().max(254).email(),
  page: z.union([
    z.literal("index"),
    z.literal("engineering"),
    z.literal("management"),
    z.literal("executive"),
    z.literal("automatizalas"),
  ]),
  program: z.string().max(160).regex(new RegExp("\\S")),
  task: z.string().max(850),
});
export const CreateQuoteDtoSchema = z.object({
  captureCredential: z.string().regex(new RegExp("^[a-f0-9]{64}$")).optional(),
  captureId: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .optional(),
  description: z.string().max(20000).optional(),
  title: z.string().max(200).optional(),
});
export const CursorPaginationMetadataResponseDtoSchema = z.object({
  has_next_page: z.boolean(),
  next_cursor: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .nullable(),
  page_size: z.number(),
  previous_cursor: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .nullable(),
  total_count: z.number(),
});
export const CustomerInputDtoSchema = z.object({
  address: z.string().max(2000).optional(),
  email: z
    .union([z.string().max(254).email(), z.union([z.literal("")])])
    .optional(),
  name: z.string().min(1).max(200),
  phone: z.string().max(80).optional(),
  type: z.union([z.literal("person"), z.literal("company")]).optional(),
  vatId: z.string().max(80).optional(),
});
export const CustomerResponseDtoSchema = z.object({
  address: z.string(),
  archived: z.boolean(),
  email: z.string(),
  id: z.string(),
  name: z.string(),
  organizationId: z.string(),
  phone: z.string(),
  type: z.union([z.literal("person"), z.literal("company")]),
  vatId: z.string(),
  version: z.number(),
});
export const CustomerPageResponseDtoSchema = z.object({
  data: z.array(CustomerResponseDtoSchema),
  pagination: CursorPaginationMetadataResponseDtoSchema,
});
export const DeleteQuoteResponseDtoSchema = z.object({
  id: z.string(),
  shareLinkCount: z.number(),
});
export const DocumentBrandingResponseDtoSchema = z.object({
  accentColor: z.string(),
  companyDetails: z.string(),
  footer: z.string(),
  layout: z.union([
    z.literal("classic"),
    z.literal("studio"),
    z.literal("blueprint"),
    z.literal("editorial"),
  ]),
  primaryColor: z.string(),
  terms: z.string(),
  textColor: z.string(),
});
export const MemberActivityResponseDtoSchema = z.object({
  action: z.string(),
  createdAt: z.string(),
  id: z.string(),
  projectId: z.string().nullable(),
  quoteId: z.string().nullable(),
  target: z.string(),
});
export const MemberActivityPageResponseDtoSchema = z.object({
  data: z.array(MemberActivityResponseDtoSchema),
  pagination: CursorPaginationMetadataResponseDtoSchema,
});
export const MoveQuoteDtoSchema = z.object({
  projectId: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid(),
  version: z.number().int().min(1),
});
export const OrderDtoSchema = z.object({
  course: z.union([
    z.literal("llm-fundamentals"),
    z.literal("ai-engineering-crash-course"),
  ]),
  createdAt: z.string().datetime({ offset: true }),
  currency: z.string(),
  id: z.string(),
  quantity: z.number(),
  unitPrice: z.number(),
});
export const OrganizationProfileInputDtoSchema = z.object({
  address: z.string().max(500),
  city: z.string().max(200),
  country: z.string().min(2).max(2),
  defaultVatRate: z.number().min(0).max(100).multipleOf(0.01),
  email: z.union([z.string().max(254).email(), z.union([z.literal("")])]),
  name: z.string().min(1).max(200).regex(new RegExp("\\S")),
  phone: z.string().max(80),
  postalCode: z.string().max(30),
  preferredLanguage: z.union([z.literal("de"), z.literal("en")]),
  version: z.number().int().min(1),
});
export const OrganizationProfileResponseDtoSchema = z.object({
  address: z.string(),
  city: z.string(),
  configuredVatRate: z.number().nullable(),
  country: z.string(),
  defaultVatRate: z.number(),
  email: z.string(),
  id: z.string(),
  name: z.string(),
  organizationId: z.string(),
  phone: z.string(),
  postalCode: z.string(),
  preferredLanguage: z.union([z.literal("de"), z.literal("en")]),
  slug: z.string(),
  version: z.number(),
});
export const PatchBrandingDtoSchema = z.object({
  accent_color: z.string().regex(new RegExp("^#[0-9a-fA-F]{6}$")).optional(),
  company_details: z.string().max(2000).optional(),
  default_terms: z.string().max(4000).optional(),
  document_layout: z
    .union([
      z.literal("classic"),
      z.literal("studio"),
      z.literal("blueprint"),
      z.literal("editorial"),
    ])
    .optional(),
  document_locale: z.union([z.literal("hu")]).optional(),
  footer_text: z.string().max(2000).optional(),
  logo_upload_intent_id: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .nullable()
    .optional(),
  primary_color: z.string().regex(new RegExp("^#[0-9a-fA-F]{6}$")).optional(),
  text_color: z.string().regex(new RegExp("^#[0-9a-fA-F]{6}$")).optional(),
});
export const PatchOrganizationProfileDtoSchema = z.object({
  address: z.string().max(500).optional(),
  city: z.string().max(200).optional(),
  country: z.string().min(2).max(2).optional(),
  defaultVatRate: z
    .number()
    .min(0)
    .max(100)
    .multipleOf(0.01)
    .nullable()
    .optional(),
  email: z
    .union([z.string().max(254).email(), z.union([z.literal("")])])
    .optional(),
  name: z.string().min(1).max(200).regex(new RegExp("\\S")).optional(),
  phone: z.string().max(80).optional(),
  postalCode: z.string().max(30).optional(),
  preferredLanguage: z.union([z.literal("de"), z.literal("en")]).optional(),
  profileId: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .optional(),
  slug: z
    .string()
    .min(1)
    .max(48)
    .regex(new RegExp("^[a-z0-9]+(?:-[a-z0-9]+)*$"))
    .optional(),
  version: z.number().int().min(1),
});
export const RecipientInputDtoSchema = z.object({
  address: z.string().max(2000),
  email: z.union([z.string().max(254).email(), z.union([z.literal("")])]),
  name: z.string().max(200),
  phone: z.string().max(80),
  vatId: z.string().max(80),
});
export const PatchQuoteDtoSchema = z.object({
  description: z.string().max(20000).optional(),
  language: z.union([z.literal("de"), z.literal("en")]).optional(),
  lines: z.array(QuoteLineDtoSchema).max(200).optional(),
  notes: z.string().max(5000).optional(),
  recipient: RecipientInputDtoSchema.nullable().optional(),
  reviewed: z.boolean().optional(),
  site: z.string().max(2000).optional(),
  title: z.string().max(200).optional(),
  version: z.number().int().min(1),
});
export const PatchRecipientDtoSchema = z.object({
  address: z.string().max(2000).optional(),
  email: z
    .union([z.string().max(254).email(), z.union([z.literal("")])])
    .optional(),
  name: z.string().min(1).max(200).regex(new RegExp("\\S")).optional(),
  phone: z.string().max(80).optional(),
  vatId: z.string().max(80).optional(),
  version: z.number().int().min(1),
});
export const PilotLessonDtoSchema = z.object({
  answer: z.string(),
  example: z.string(),
  introduction: z.string(),
  question: z.string(),
  title: z.string(),
});
export const PrepareQuoteDtoSchema = z.object({
  newProjectName: z.string().min(1).max(200).optional(),
  projectId: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .nullable()
    .optional(),
  version: z.number().int().min(1),
});
export const RecipientResponseDtoSchema = z.object({
  address: z.string(),
  email: z.string(),
  name: z.string(),
  phone: z.string(),
  vatId: z.string(),
});
export const PresentationResponseDtoSchema = z.object({
  branding: DocumentBrandingResponseDtoSchema,
  business: BusinessContactResponseDtoSchema,
  draft: z.boolean(),
  gross: z.number(),
  issuedAt: z.string(),
  language: z.union([z.literal("de"), z.literal("en")]),
  lines: z.array(CommercialLineResponseDtoSchema),
  logoDataUrl: z.string().nullable(),
  net: z.number(),
  recipient: RecipientResponseDtoSchema,
  reference: z.string(),
  site: z.string(),
  tax: z.number(),
  title: z.string(),
  validUntil: z.string().nullable(),
});
export const ProjectAuditResponseDtoSchema = z.object({
  action: z.union([
    z.literal("project.created"),
    z.literal("project.updated"),
    z.literal("project.archived"),
    z.literal("project.restored"),
    z.literal("project.deleted"),
    z.literal("quote.created"),
    z.literal("quote.updated"),
    z.literal("quote.prepared"),
    z.literal("quote.moved"),
    z.literal("quote.deleted"),
    z.literal("offer.published"),
    z.literal("offer.revoked"),
    z.literal("offer.decided"),
    z.literal("workflow.started"),
    z.literal("workflow.completed"),
    z.literal("workflow.failed"),
  ]),
  actorKind: z.union([
    z.literal("member"),
    z.literal("customer"),
    z.literal("system"),
  ]),
  createdAt: z.string(),
  id: z.string(),
  organizationId: z.string(),
  projectId: z.string().nullable(),
  quoteId: z.string().nullable(),
  userId: z.string().nullable(),
});
export const ProjectAuditPageResponseDtoSchema = z.object({
  data: z.array(ProjectAuditResponseDtoSchema),
  pagination: CursorPaginationMetadataResponseDtoSchema,
});
export const ProjectAuditQueryDtoSchema = z.object({
  before: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .optional(),
  cursor: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .optional(),
  limit: z.number().min(1).max(100).optional(),
  projectId: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .optional(),
  search: z.string().max(200).optional(),
  status: z
    .union([z.literal("active"), z.literal("archived"), z.literal("all")])
    .optional(),
  where: z.object({}).catchall(z.unknown()).optional(),
});
export const ProjectInputDtoSchema = z.object({
  customerIds: z
    .array(
      z
        .string()
        .regex(
          new RegExp(
            "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
          ),
        )
        .uuid(),
    )
    .max(100)
    .optional(),
  name: z.string().min(1).max(200),
  site: z.string().max(2000).optional(),
});
export const ProjectResponseDtoSchema = z.object({
  archived: z.boolean(),
  customers: z.array(CustomerResponseDtoSchema),
  id: z.string(),
  name: z.string(),
  organizationId: z.string(),
  quoteCount: z.number(),
  site: z.string(),
  version: z.number(),
});
export const ProjectPageResponseDtoSchema = z.object({
  data: z.array(ProjectResponseDtoSchema),
  pagination: CursorPaginationMetadataResponseDtoSchema,
});
export const ProjectQueryDtoSchema = z.object({
  before: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .optional(),
  cursor: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .optional(),
  customerId: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .optional(),
  limit: z.number().min(1).max(100).optional(),
  search: z.string().max(200).optional(),
  status: z
    .union([z.literal("active"), z.literal("archived"), z.literal("all")])
    .optional(),
  where: z.object({}).catchall(z.unknown()).optional(),
});
export const ProjectReferenceResponseDtoSchema = z.object({
  archived: z.boolean(),
  id: z.string(),
  name: z.string(),
});
export const ProjectStatisticsResponseDtoSchema = z.object({
  projectsDeleted: z.number(),
  quotesCreated: z.number(),
  quotesDeleted: z.number(),
  quotesPublished: z.number(),
});
export const PublicDecisionDtoSchema = z.object({
  name: z.string().min(1).max(200),
  outcome: z.union([z.literal("accept"), z.literal("decline")]),
  reason: z.string().max(1000).optional(),
});
export const PublicationDecisionResponseDtoSchema = z.object({
  decidedAt: z.string(),
  id: z.string(),
  name: z.string(),
  outcome: z.union([z.literal("accept"), z.literal("decline")]),
  reason: z.string().nullable(),
});
export const PublicOfferResponseDtoSchema = z.object({
  decision: PublicationDecisionResponseDtoSchema.nullable(),
  document: PresentationResponseDtoSchema,
  id: z.string(),
  version: z.number(),
});
export const PublicOfferUnavailableResponseDtoSchema = z.object({
  code: z
    .union([
      z.literal("REQUEST_INVALID"),
      z.literal("AUTH_REQUIRED"),
      z.literal("ACCESS_DENIED"),
      z.literal("RESOURCE_NOT_FOUND"),
      z.literal("RESOURCE_GONE"),
      z.literal("RESOURCE_CONFLICT"),
      z.literal("UPLOAD_TOO_LARGE"),
      z.literal("RATE_LIMITED"),
      z.literal("SERVICE_UNAVAILABLE"),
      z.literal("INTERNAL_ERROR"),
    ])
    .optional(),
  error: z.string().optional(),
  language: z.union([z.literal("de"), z.literal("en")]),
  message: z.union([z.string(), z.array(z.string())]),
  statusCode: z.number(),
});
export const PublicationCredentialDtoSchema = z.object({
  credential: z.string().regex(new RegExp("^[a-f0-9]{64}$")),
});
export const PublicationResponseDtoSchema = z.object({
  createdAt: z.string(),
  decision: PublicationDecisionResponseDtoSchema.nullable(),
  expiresAt: z.string().nullable(),
  id: z.string(),
  quoteId: z.string(),
  state: z.union([
    z.literal("available"),
    z.literal("accepted"),
    z.literal("declined"),
    z.literal("expired"),
    z.literal("revoked"),
    z.literal("superseded"),
  ]),
  url: z.string(),
  version: z.number(),
});
export const PublishQuoteDtoSchema = z.object({
  expiresAt: z
    .string()
    .max(30)
    .datetime({ offset: true })
    .nullable()
    .optional(),
  version: z.number().int().min(1),
});
export const QuoteBasisPositionResponseDtoSchema = z.object({
  basisTitle: z.string(),
  description: z.string().max(2000),
  lineId: z.string(),
  quantity: z.number().min(0).max(10000000).nullable(),
  specification: z.string().max(2000),
  unit: z.string().max(40),
  unitPrice: z.number().min(0).max(10000000).nullable(),
  vatRate: z.number().min(0).max(100).multipleOf(0.01),
});
export const QuoteMonthCountResponseDtoSchema = z.object({
  count: z.number(),
  month: z.string(),
});
export const QuoteStageCountResponseDtoSchema = z.object({
  count: z.number(),
  status: z.union([
    z.literal("draft"),
    z.literal("reviewed"),
    z.literal("prepared"),
    z.literal("published"),
  ]),
});
export const QuoteDashboardResponseDtoSchema = z.object({
  months: z.array(QuoteMonthCountResponseDtoSchema),
  stages: z.array(QuoteStageCountResponseDtoSchema),
});
export const QuoteResponseDtoSchema = z.object({
  activePublicationId: z.string().nullable(),
  basis: BasisEvidenceResponseDtoSchema.nullable(),
  basisPositions: z.array(QuoteBasisPositionResponseDtoSchema).optional(),
  complete: z.boolean(),
  createdAt: z.string(),
  customerId: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .nullable(),
  description: z.string(),
  gross: z.number(),
  id: z.string(),
  language: z.union([z.literal("de"), z.literal("en")]),
  lines: z.array(QuoteLineDtoSchema),
  net: z.number(),
  notes: z.string(),
  organizationId: z.string(),
  project: ProjectReferenceResponseDtoSchema.nullable().optional(),
  projectId: z.string().nullable(),
  recipient: RecipientResponseDtoSchema.nullable(),
  reviewed: z.boolean(),
  site: z.string(),
  status: z.union([
    z.literal("draft"),
    z.literal("reviewed"),
    z.literal("prepared"),
    z.literal("published"),
  ]),
  tax: z.number(),
  title: z.string(),
  updatedAt: z.string(),
  version: z.number(),
});
export const QuotePageResponseDtoSchema = z.object({
  data: z.array(QuoteResponseDtoSchema),
  pagination: CursorPaginationMetadataResponseDtoSchema,
});
export const QuoteQueryDtoSchema = z.object({
  before: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .optional(),
  cursor: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .optional(),
  customerId: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .optional(),
  limit: z.number().min(1).max(100).optional(),
  projectId: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .optional(),
  search: z.string().max(200).optional(),
  stage: z
    .union([
      z.literal("draft"),
      z.literal("reviewed"),
      z.literal("prepared"),
      z.literal("published"),
    ])
    .optional(),
  status: z
    .union([z.literal("active"), z.literal("archived"), z.literal("all")])
    .optional(),
  where: z.object({}).catchall(z.unknown()).optional(),
});
export const SaveBrandingDtoSchema = z.object({
  accent_color: z.string().regex(new RegExp("^#[0-9a-fA-F]{6}$")),
  company_details: z.string().max(2000),
  default_terms: z.string().max(4000).optional(),
  document_layout: z
    .union([
      z.literal("classic"),
      z.literal("studio"),
      z.literal("blueprint"),
      z.literal("editorial"),
    ])
    .optional(),
  document_locale: z.union([z.literal("hu")]).optional(),
  footer_text: z.string().max(2000),
  logo_upload_intent_id: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .nullable()
    .optional(),
  primary_color: z.string().regex(new RegExp("^#[0-9a-fA-F]{6}$")),
  text_color: z.string().regex(new RegExp("^#[0-9a-fA-F]{6}$")),
});
export const SaveOfferAssociationDtoSchema = z.object({
  customerId: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .optional(),
  newCustomer: CustomerInputDtoSchema.optional(),
  newProjectName: z.string().min(1).max(200).optional(),
  newProjectSite: z.string().max(2000).optional(),
  projectId: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid()
    .nullable()
    .optional(),
  version: z.number().int().min(1),
});
export const SaveQuoteDtoSchema = z.object({
  description: z.string().max(20000),
  language: z.union([z.literal("de"), z.literal("en")]),
  lines: z.array(QuoteLineDtoSchema).max(200),
  notes: z.string().max(5000),
  recipient: RecipientInputDtoSchema.nullable().optional(),
  reviewed: z.boolean(),
  site: z.string().max(2000),
  title: z.string().max(200),
  version: z.number().int().min(1),
});
export const TeamCheckoutDtoSchema = z.object({
  course: z.union([
    z.literal("llm-fundamentals"),
    z.literal("ai-engineering-crash-course"),
  ]),
  quantity: z.number().min(1).max(100),
  requestId: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid(),
  teamId: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid(),
});
export const UpdateCustomerDtoSchema = z.object({
  address: z.string().max(2000).optional(),
  email: z
    .union([z.string().max(254).email(), z.union([z.literal("")])])
    .optional(),
  name: z.string().min(1).max(200).optional(),
  phone: z.string().max(80).optional(),
  type: z.union([z.literal("person"), z.literal("company")]).optional(),
  vatId: z.string().max(80).optional(),
  version: z.number().int().min(1),
});
export const UpdateProjectDtoSchema = z.object({
  customerIds: z
    .array(
      z
        .string()
        .regex(
          new RegExp(
            "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
          ),
        )
        .uuid(),
    )
    .max(100)
    .optional(),
  name: z.string().min(1).max(200).optional(),
  site: z.string().max(2000).optional(),
  version: z.number().int().min(1),
});
export const UpdateRecipientDtoSchema = z.object({
  address: z.string().max(2000),
  email: z.union([z.string().max(254).email(), z.union([z.literal("")])]),
  name: z.string().min(1).max(200).regex(new RegExp("\\S")),
  phone: z.string().max(80),
  vatId: z.string().max(80),
  version: z.number().int().min(1),
});
export const UploadTargetResponseDtoSchema = z.object({
  expires_at: z.string().datetime({ offset: true }),
  headers: z.object({}).catchall(z.string()),
  method: z.union([z.literal("PUT")]),
  upload_intent_id: z
    .string()
    .regex(
      new RegExp(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
      ),
    )
    .uuid(),
  url: z.string(),
});
export const VersionDtoSchema = z.object({ version: z.number().int().min(1) });
