/** Generated from apps/backend/openapi.json. Run pnpm api:generate; do not edit. */
export interface paths {
  "/api/brandings": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["BrandingsController_get"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch: operations["BrandingsController_save"];
    trace?: never;
  };
  "/api/brandings/document-preview": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["PresentationsController_branding"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/brandings/logo/upload-url": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["BrandingsController_uploadLogo"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["CatalogController_list"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/{course}/assessments/{task}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["AssessmentController_history"];
    put?: never;
    post: operations["AssessmentController_submit"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/{course}/lesson": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["LicensingController_lesson"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/{course}/materials/{file}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["LearningController_material"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/{course}/playback": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put: operations["LearningController_playback"];
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/{course}/player": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["LearningController_player"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/{course}/practice/{task}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["PracticeController_submit"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/{course}/practice/{task}/{id}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["PracticeController_read"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/{course}/progress": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["LearningController_progress"];
    put: operations["LearningController_update"];
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/{course}/study/{lesson}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["StudyController_list"];
    put?: never;
    post: operations["StudyController_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/{course}/study/{lesson}/{id}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["StudyController_read"];
    put: operations["StudyController_update"];
    post?: never;
    delete: operations["StudyController_delete"];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/batches": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["BatchesController_list"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/batches/{link}/disable": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["BatchesController_disable"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/batches/{link}/replace": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["BatchesController_replace"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/certificates": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["CertificateController_list"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/certificates/{id}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["CertificateController_verify"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/certificates/{id}/pdf": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["CertificateController_download"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/claims/{link}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["LicensingController_preview"];
    put?: never;
    post: operations["LicensingController_claim"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/joins": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["JoinController_mine"];
    put?: never;
    post: operations["JoinController_apply"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/joins/{id}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["JoinController_decide"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/joins/code": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["JoinController_code"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/joins/team": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["JoinController_team"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/library": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["LicensingController_library"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/library/offers": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["LicensingController_offers"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/notices": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["NoticesController_inbox"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/notices/read": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["NoticesController_markRead"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/notices/status": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["NoticesController_status"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/orders": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["OrdersController_list"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/orders/history": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["OrdersController_historyForBuyer"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/orders/personal": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["OrdersController_personal"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/orders/receipt/{requestId}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["OrdersController_receipt"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/orders/requests": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["OrdersController_pending"];
    put?: never;
    post: operations["OrdersController_requestSeats"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/orders/team": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["OrdersController_history"];
    put?: never;
    post: operations["OrdersController_team"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/ownership/close": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["OwnershipController_close"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/ownership/transfer": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["OwnershipController_transfer"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/reports": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["ReportingController_list"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/reports/csv": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["ReportingController_download"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/staff": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["StaffController_me"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/staff/access": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["StaffController_access"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/staff/audit": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["StaffController_audit"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/staff/catalog": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["StaffController_offers"];
    put?: never;
    post: operations["StaffController_publish"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/staff/grant": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["StaffController_grant"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/staff/lookup": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["StaffController_lookup"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/courses/staff/replace/{id}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["StaffController_replace"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/customers": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["CustomersController_list"];
    put?: never;
    post: operations["CustomersController_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/customers/{id}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["CustomersController_get"];
    put?: never;
    post?: never;
    delete: operations["CustomersController_delete"];
    options?: never;
    head?: never;
    patch: operations["CustomersController_update"];
    trace?: never;
  };
  "/api/customers/{id}/archive": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch: operations["CustomersController_archive"];
    trace?: never;
  };
  "/api/customers/bulk-archive": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch: operations["CustomersController_bulkArchive"];
    trace?: never;
  };
  "/api/customers/bulk-delete": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["CustomersController_bulkDelete"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/inquiries": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["InquiriesController_submit"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/organizations/members/{id}/activity": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["OrganizationsController_memberActivity"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/organizations/profile": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["OrganizationsController_profile"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch: operations["OrganizationsController_updateProfile"];
    trace?: never;
  };
  "/api/projects": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["ProjectsController_list"];
    put?: never;
    post: operations["ProjectsController_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/projects/{id}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["ProjectsController_get"];
    put?: never;
    post?: never;
    delete: operations["ProjectsController_delete"];
    options?: never;
    head?: never;
    patch: operations["ProjectsController_update"];
    trace?: never;
  };
  "/api/projects/{id}/archive": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch: operations["ProjectsController_archive"];
    trace?: never;
  };
  "/api/projects/audit": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["ProjectsController_audit"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/projects/bulk-archive": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch: operations["ProjectsController_bulkArchive"];
    trace?: never;
  };
  "/api/projects/bulk-delete": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["ProjectsController_bulkDelete"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/projects/statistics": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["ProjectsController_statistics"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/public/offers/{id}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["PublicOffersController_view"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/public/offers/{id}/decision": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["PublicOffersController_decide"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/public/offers/{id}/pdf": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["PublicOffersController_pdf"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/quotes": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["QuotesController_list"];
    put?: never;
    post: operations["QuotesController_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/quotes/{id}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["QuotesController_get"];
    put?: never;
    post?: never;
    delete: operations["QuotesController_delete"];
    options?: never;
    head?: never;
    patch: operations["QuotesController_save"];
    trace?: never;
  };
  "/api/quotes/{id}/document-preview": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["PresentationsController_preview"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/quotes/{id}/duplicate": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["QuotesController_duplicate"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/quotes/{id}/lines": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["QuotesController_addLine"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/quotes/{id}/move": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["QuotesController_move"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/quotes/{id}/prepare": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["QuotesController_prepare"];
    delete?: never;
    options?: never;
    head?: never;
    patch: operations["QuotesController_saveOfferAssociation"];
    trace?: never;
  };
  "/api/quotes/{id}/presentation": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["PresentationsController_get"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/quotes/{id}/project": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch: operations["QuotesController_reassignProject"];
    trace?: never;
  };
  "/api/quotes/{id}/publications": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["PublicationsController_list"];
    put?: never;
    post: operations["PublicationsController_publish"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/quotes/{id}/publications/{publicationId}/revoke": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["PublicationsController_revoke"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/quotes/{id}/recipient": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch: operations["QuotesController_recipient"];
    trace?: never;
  };
  "/api/quotes/bulk-delete": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations["QuotesController_bulkDelete"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/quotes/capture-intent": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["QuotesController_captureIntent"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/quotes/dashboard": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations["QuotesController_dashboard"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
}
export type webhooks = Record<string, never>;
export interface components {
  schemas: {
    ApiErrorResponseDto: {
      /** @enum {string} */
      code?:
        | "REQUEST_INVALID"
        | "AUTH_REQUIRED"
        | "ACCESS_DENIED"
        | "RESOURCE_NOT_FOUND"
        | "RESOURCE_GONE"
        | "RESOURCE_CONFLICT"
        | "UPLOAD_TOO_LARGE"
        | "RATE_LIMITED"
        | "SERVICE_UNAVAILABLE"
        | "INTERNAL_ERROR";
      error?: string;
      message: string | string[];
      statusCode: number;
    };
    ArchiveDto: {
      archived: boolean;
      version: number;
    };
    AssessmentDto: {
      /** Format: uuid */
      id: string;
      /** @enum {string} */
      kind: "diagnostic" | "quiz" | "final";
      questions: components["schemas"]["AssessmentQuestionDto"][];
      /** Format: uuid */
      requestId: string;
      threshold: number | null;
      title: string;
    };
    AssessmentHistoryDto: {
      data: components["schemas"]["AssessmentResultDto"][];
      pagination: components["schemas"]["CursorPaginationMetadataResponseDto"];
    };
    AssessmentInputDto: {
      answers: number[];
      /** Format: uuid */
      requestId: string;
      version: number;
    };
    AssessmentQuestionDto: {
      milestone: boolean;
      options: string[];
      prompt: string;
    };
    AssessmentResultDto: {
      answers: number[];
      /** Format: date-time */
      createdAt: string;
      /** Format: uuid */
      id: string;
      passed: boolean | null;
      score: number;
      version: number;
    };
    AuditDto: {
      action: string;
      actor: string;
      /** Format: date-time */
      createdAt: string;
      /** Format: uuid */
      id: string;
      outcome: string;
      target: string;
    };
    AuditPageDto: {
      data: components["schemas"]["AuditDto"][];
      pagination: components["schemas"]["CursorPaginationMetadataResponseDto"];
    };
    BasisEvidenceResponseDto: {
      id: string;
      lines: components["schemas"]["QuoteLineDto"][];
      title: string;
      version: number;
    };
    BatchDto: {
      course: string;
      /** Format: uuid */
      courseId: string;
      disabled: boolean;
      link: string;
      orderId: string;
      quantity: number;
      remaining: number;
      title: string;
    };
    BrandingLogoUploadDto: {
      /** @enum {string} */
      content_type: "image/jpeg" | "image/png" | "image/webp";
    };
    BrandingPreviewDto: {
      /** @example #f5f5f5 */
      accent_color: string;
      company_details: string;
      default_terms?: string;
      /** @enum {string} */
      document_layout?: "classic" | "studio" | "blueprint" | "editorial";
      /** @enum {string} */
      document_locale?: "hu";
      footer_text: string;
      /**
       * Format: uuid
       * @description Omit to keep the logo; null removes it; a UUIDv7 claims a new upload.
       */
      logo_upload_intent_id?: string | null;
      /** @example #171717 */
      primary_color: string;
      /** Format: uuid */
      quoteId?: string;
      /** @example #0a0a0a */
      text_color: string;
    };
    BrandingResponseDto: {
      accent_color: string;
      company_details: string;
      default_terms: string;
      default_vat_rate: number | null;
      /** @enum {string} */
      document_layout: "classic" | "studio" | "blueprint" | "editorial";
      document_locale: string;
      footer_text: string;
      logo_url: string | null;
      /** Format: date-time */
      logo_url_expires_at: string | null;
      primary_color: string;
      text_color: string;
    };
    BulkArchiveDto: {
      archived: boolean;
      entries: components["schemas"]["BulkEntryDto"][];
    };
    BulkEntryDto: {
      /** Format: uuid */
      id: string;
      version: number;
    };
    BulkMutationResponseDto: {
      affectedCount: number;
    };
    BulkSelectionDto: {
      entries: components["schemas"]["BulkEntryDto"][];
    };
    BusinessContactResponseDto: {
      address: string;
      city: string;
      country: string;
      email: string;
      name: string;
      phone: string;
      postalCode: string;
    };
    CaptureIntentResponseDto: {
      credential: string;
      /** Format: uuid */
      id: string;
      /** @enum {string} */
      language: "de" | "en";
    };
    CertificateDto: {
      course: string;
      /** Format: date */
      date: string;
      /** Format: uuid */
      id: string;
      name: string;
      ready: boolean;
      valid: boolean;
      version: number;
    };
    CertificatePageDto: {
      data: components["schemas"]["CertificateDto"][];
      pagination: components["schemas"]["CursorPaginationMetadataResponseDto"];
    };
    CertificateQueryDto: {
      /**
       * Format: uuid
       * @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records.
       */
      before?: string;
      /** Format: uuid */
      credential?: string;
      /**
       * Format: uuid
       * @description UUIDv7 ID of the final record from the previous page
       */
      cursor?: string;
      /** @default 10 */
      limit?: number;
    };
    CertificateVerificationDto: {
      course: string;
      /** Format: date */
      date: string;
      name: string;
      valid: boolean;
    };
    CheckoutDto: {
      catalogVersion: number;
      course: string;
      /**
       * @default completed
       * @enum {string}
       */
      outcome?: "completed" | "failed" | "canceled";
      /** Format: uuid */
      requestId: string;
    };
    CheckResultDto: {
      label: string;
      passed: boolean;
    };
    ClaimDto: {
      /** Format: uuid */
      account?: string;
    };
    ClaimPreviewDto: {
      available: boolean;
      course: string;
      disabled: boolean;
      owned: boolean;
      title: string;
    };
    CloseTeamDto: {
      name: string;
      /** Format: uuid */
      teamId: string;
    };
    CommercialLineResponseDto: {
      description: string;
      quantity: number | null;
      specification: string;
      unit: string;
      unitPrice: number | null;
      vatRate: number;
    };
    CompletionDto: {
      /** Format: date-time */
      completedAt: string;
      /** Format: uuid */
      id: string;
      version: number;
    };
    CourseAccessDto: {
      course: string;
    };
    CourseProgressDto: {
      completed: number;
      completion: components["schemas"]["CompletionDto"] | null;
      requirements: components["schemas"]["RequirementDto"][];
      started: boolean;
      total: number;
      version: number;
    };
    CourseSummaryDto: {
      chapters: string[];
      contentVersion: number;
      /** @enum {string} */
      cover: "bird" | "plane";
      description: string;
      duration: string;
      /** Format: uuid */
      id: string;
      label: string;
      language: string;
      lessonCount: number;
      level: string;
      listed: boolean;
      prerequisite: string;
      price: number;
      slug: string;
      title: string;
      version: number;
    };
    CreateInquiryDto: {
      /** Format: email */
      email: string;
      /** @enum {string} */
      page:
        "index" | "engineering" | "management" | "executive" | "automatizalas";
      program: string;
      task: string;
    };
    CreateQuoteDto: {
      captureCredential?: string;
      /** Format: uuid */
      captureId?: string;
      description?: string;
      title?: string;
    };
    CursorPaginationMetadataResponseDto: {
      /** @example false */
      has_next_page: boolean;
      /** Format: uuid */
      next_cursor: string | null;
      /** @example 10 */
      page_size: number;
      /** Format: uuid */
      previous_cursor: string | null;
      /** @example 42 */
      total_count: number;
    };
    CustomerInputDto: {
      address?: string;
      /** Format: email */
      email?: string | "";
      name: string;
      phone?: string;
      /** @enum {string} */
      type?: "person" | "company";
      vatId?: string;
    };
    CustomerPageResponseDto: {
      data: components["schemas"]["CustomerResponseDto"][];
      pagination: components["schemas"]["CursorPaginationMetadataResponseDto"];
    };
    CustomerResponseDto: {
      address: string;
      archived: boolean;
      email: string;
      id: string;
      name: string;
      organizationId: string;
      phone: string;
      /** @enum {string} */
      type: "person" | "company";
      vatId: string;
      version: number;
    };
    DeleteQuoteResponseDto: {
      id: string;
      shareLinkCount: number;
    };
    DocumentBrandingResponseDto: {
      accentColor: string;
      companyDetails: string;
      footer: string;
      /** @enum {string} */
      layout: "classic" | "studio" | "blueprint" | "editorial";
      primaryColor: string;
      terms: string;
      textColor: string;
    };
    GrantDto: {
      /** @enum {string} */
      courseId:
        | "01a2771e-2811-78af-a430-f3b95550aeeb"
        | "01a2771e-2811-7b07-a168-81136ee59e88";
      reason: string;
      /** Format: uuid */
      userId: string;
    };
    GuideFrameDto: {
      explanation: string;
      percent?: number;
      screen: string;
    };
    InboxDto: {
      data: components["schemas"]["NoticeDto"][];
      pagination: components["schemas"]["CursorPaginationMetadataResponseDto"];
    };
    JoinCodeDto: {
      /** Format: uuid */
      code: string;
    };
    JoinDecisionDto: {
      approve: boolean;
    };
    JoinDto: {
      /** Format: date-time */
      createdAt: string;
      email: string;
      /** Format: uuid */
      id: string;
      /** @enum {string} */
      status: "pending" | "approved" | "declined";
      team: string;
    };
    JoinInputDto: {
      /** Format: uuid */
      code: string;
    };
    JoinPageDto: {
      data: components["schemas"]["JoinDto"][];
      pagination: components["schemas"]["CursorPaginationMetadataResponseDto"];
    };
    LessonBlockDto: {
      emphasis?: string;
      filename?: string;
      frames?: components["schemas"]["GuideFrameDto"][];
      /** @enum {string} */
      kind:
        | "heading"
        | "solution"
        | "tokens"
        | "context"
        | "approval"
        | "exercise"
        | "scenario"
        | "code"
        | "video"
        | "prompt"
        | "download"
        | "paragraph"
        | "example"
        | "diagram"
        | "question"
        | "explanation";
      practice?: components["schemas"]["PracticeDto"];
      steps?: string[];
      terms?: components["schemas"]["TermDto"][];
      text: string;
      url?: string;
    };
    LessonOutlineDto: {
      added: boolean;
      chapter: string;
      /** Format: uuid */
      chapterId: string;
      completed: boolean;
      /** Format: uuid */
      id: string;
      title: string;
    };
    LibraryEntryDto: {
      course: string;
      /** Format: uuid */
      licenseId: string;
    };
    LookupDto: {
      /**
       * Format: uuid
       * @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records.
       */
      before?: string;
      /**
       * Format: uuid
       * @description UUIDv7 ID of the final record from the previous page
       */
      cursor?: string;
      /** Format: email */
      email: string;
      /** @default 10 */
      limit?: number;
    };
    MaterialQueryDto: {
      expires: string;
      signature: string;
    };
    MemberActivityPageResponseDto: {
      data: components["schemas"]["MemberActivityResponseDto"][];
      pagination: components["schemas"]["CursorPaginationMetadataResponseDto"];
    };
    MemberActivityResponseDto: {
      action: string;
      createdAt: string;
      id: string;
      projectId: string | null;
      quoteId: string | null;
      target: string;
    };
    MoveQuoteDto: {
      /** Format: uuid */
      projectId: string;
      version: number;
    };
    NoticeDto: {
      /** Format: date-time */
      createdAt: string;
      detail: string;
      href: string;
      /** Format: uuid */
      id: string;
      subject: string;
      unread: boolean;
    };
    NoticeStatusDto: {
      hasUnread: boolean;
    };
    OrderDto: {
      buyerEmail: string | null;
      course: string;
      courseTitle: string | null;
      /** Format: date-time */
      createdAt: string;
      currency: string;
      /** Format: uuid */
      fulfillmentId: string | null;
      id: string;
      /** Format: uuid */
      personalWorkspaceId: string | null;
      quantity: number;
      /** Format: uuid */
      requestId: string;
      /** @enum {string} */
      status: "completed" | "failed" | "canceled";
      teamName: string | null;
      total: number;
      unitPrice: number;
    };
    OrganizationProfileInputDto: {
      address: string;
      city: string;
      country: string;
      defaultVatRate: number;
      /** Format: email */
      email: string | "";
      name: string;
      phone: string;
      postalCode: string;
      /** @enum {string} */
      preferredLanguage: "de" | "en";
      version: number;
    };
    OrganizationProfileResponseDto: {
      address: string;
      city: string;
      configuredVatRate: number | null;
      country: string;
      defaultVatRate: number;
      email: string;
      id: string;
      name: string;
      organizationId: string;
      phone: string;
      postalCode: string;
      /** @enum {string} */
      preferredLanguage: "de" | "en";
      slug: string;
      version: number;
    };
    PatchBrandingDto: {
      /** @example #f5f5f5 */
      accent_color?: string;
      company_details?: string;
      default_terms?: string;
      /** @enum {string} */
      document_layout?: "classic" | "studio" | "blueprint" | "editorial";
      /** @enum {string} */
      document_locale?: "hu";
      footer_text?: string;
      /**
       * Format: uuid
       * @description Omit to keep the logo; null removes it; a UUIDv7 claims a new upload.
       */
      logo_upload_intent_id?: string | null;
      /** @example #171717 */
      primary_color?: string;
      /** @example #0a0a0a */
      text_color?: string;
    };
    PatchOrganizationProfileDto: {
      address?: string;
      city?: string;
      country?: string;
      defaultVatRate?: number | null;
      /** Format: email */
      email?: string | "";
      name?: string;
      phone?: string;
      postalCode?: string;
      /** @enum {string} */
      preferredLanguage?: "de" | "en";
      /** Format: uuid */
      profileId?: string;
      slug?: string;
      version: number;
    };
    PatchQuoteDto: {
      description?: string;
      /** @enum {string} */
      language?: "de" | "en";
      lines?: components["schemas"]["QuoteLineDto"][];
      notes?: string;
      recipient?: components["schemas"]["RecipientInputDto"] | null;
      reviewed?: boolean;
      site?: string;
      title?: string;
      version: number;
    };
    PatchRecipientDto: {
      address?: string;
      /** Format: email */
      email?: string | "";
      name?: string;
      phone?: string;
      vatId?: string;
      version: number;
    };
    PilotLessonDto: {
      answer: string;
      /** Format: uuid */
      chapterId: string;
      example: string;
      /** Format: uuid */
      id: string;
      introduction: string;
      question: string;
      title: string;
    };
    PlaybackDto: {
      /** Format: uuid */
      lesson: string;
      offset: number;
      rate: number;
      voice: string;
    };
    PlayerDto: {
      added: boolean;
      assessments: components["schemas"]["AssessmentDto"][];
      blocks: components["schemas"]["LessonBlockDto"][];
      chapter: string;
      /** Format: uuid */
      chapterId: string;
      completed: boolean;
      /** Format: uuid */
      id: string;
      outline: components["schemas"]["LessonOutlineDto"][];
      playback: components["schemas"]["PlaybackDto"] | null;
      position: number;
      recordings: components["schemas"]["RecordingDto"][];
      sentences: string[];
      status: components["schemas"]["RequirementsDto"];
      title: string;
      version: number;
    };
    PlayerQueryDto: {
      /** Format: uuid */
      lesson?: string;
    };
    PracticeDto: {
      /** Format: uuid */
      id: string;
      latest?: components["schemas"]["PracticeResultDto"];
      /** @enum {string} */
      mode?: "sequence" | "spec";
      options: string[];
      version: number;
    };
    PracticeInputDto: {
      choice: number;
      version: number;
    };
    PracticeResultDto: {
      answer: string;
      choice: number;
      /** Format: uuid */
      id: string;
      passed: boolean;
      solution: string;
      tests: components["schemas"]["CheckResultDto"][];
    };
    PrepareQuoteDto: {
      newProjectName?: string;
      /** Format: uuid */
      projectId?: string | null;
      version: number;
    };
    PresentationResponseDto: {
      branding: components["schemas"]["DocumentBrandingResponseDto"];
      business: components["schemas"]["BusinessContactResponseDto"];
      draft: boolean;
      gross: number;
      issuedAt: string;
      /** @enum {string} */
      language: "de" | "en";
      lines: components["schemas"]["CommercialLineResponseDto"][];
      logoDataUrl: string | null;
      net: number;
      recipient: components["schemas"]["RecipientResponseDto"];
      reference: string;
      site: string;
      tax: number;
      title: string;
      validUntil: string | null;
    };
    ProjectAuditPageResponseDto: {
      data: components["schemas"]["ProjectAuditResponseDto"][];
      pagination: components["schemas"]["CursorPaginationMetadataResponseDto"];
    };
    ProjectAuditQueryDto: {
      /**
       * Format: uuid
       * @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records.
       */
      before?: string;
      /**
       * Format: uuid
       * @description UUIDv7 ID of the final record from the previous page
       */
      cursor?: string;
      /** @default 10 */
      limit?: number;
      /** Format: uuid */
      projectId?: string;
      search?: string;
      /** @enum {string} */
      status?: "active" | "archived" | "all";
      where?: {
        [key: string]: unknown;
      };
    };
    ProjectAuditResponseDto: {
      /** @enum {string} */
      action:
        | "project.created"
        | "project.updated"
        | "project.archived"
        | "project.restored"
        | "project.deleted"
        | "quote.created"
        | "quote.updated"
        | "quote.prepared"
        | "quote.moved"
        | "quote.deleted"
        | "offer.published"
        | "offer.revoked"
        | "offer.decided"
        | "workflow.started"
        | "workflow.completed"
        | "workflow.failed";
      /** @enum {string} */
      actorKind: "member" | "customer" | "system";
      createdAt: string;
      id: string;
      organizationId: string;
      projectId: string | null;
      quoteId: string | null;
      userId: string | null;
    };
    ProjectInputDto: {
      customerIds?: string[];
      name: string;
      site?: string;
    };
    ProjectPageResponseDto: {
      data: components["schemas"]["ProjectResponseDto"][];
      pagination: components["schemas"]["CursorPaginationMetadataResponseDto"];
    };
    ProjectQueryDto: {
      /**
       * Format: uuid
       * @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records.
       */
      before?: string;
      /**
       * Format: uuid
       * @description UUIDv7 ID of the final record from the previous page
       */
      cursor?: string;
      /** Format: uuid */
      customerId?: string;
      /** @default 10 */
      limit?: number;
      search?: string;
      /** @enum {string} */
      status?: "active" | "archived" | "all";
      where?: {
        [key: string]: unknown;
      };
    };
    ProjectReferenceResponseDto: {
      archived: boolean;
      id: string;
      name: string;
    };
    ProjectResponseDto: {
      archived: boolean;
      customers: components["schemas"]["CustomerResponseDto"][];
      id: string;
      name: string;
      organizationId: string;
      quoteCount: number;
      site: string;
      version: number;
    };
    ProjectStatisticsResponseDto: {
      projectsDeleted: number;
      quotesCreated: number;
      quotesDeleted: number;
      quotesPublished: number;
    };
    PublicationCredentialDto: {
      credential: string;
    };
    PublicationDecisionResponseDto: {
      decidedAt: string;
      id: string;
      name: string;
      /** @enum {string} */
      outcome: "accept" | "decline";
      reason: string | null;
    };
    PublicationDto: {
      /** @enum {string} */
      courseId:
        | "01a2771e-2811-78af-a430-f3b95550aeeb"
        | "01a2771e-2811-7b07-a168-81136ee59e88";
      listed: boolean;
      price: number;
      version: number;
    };
    PublicationResponseDto: {
      createdAt: string;
      decision: components["schemas"]["PublicationDecisionResponseDto"] | null;
      expiresAt: string | null;
      id: string;
      quoteId: string;
      /** @enum {string} */
      state:
        | "available"
        | "accepted"
        | "declined"
        | "expired"
        | "revoked"
        | "superseded";
      url: string;
      version: number;
    };
    PublicDecisionDto: {
      name: string;
      /** @enum {string} */
      outcome: "accept" | "decline";
      reason?: string;
    };
    PublicOfferResponseDto: {
      decision: components["schemas"]["PublicationDecisionResponseDto"] | null;
      document: components["schemas"]["PresentationResponseDto"];
      id: string;
      version: number;
    };
    PublicOfferUnavailableResponseDto: {
      /** @enum {string} */
      code?:
        | "REQUEST_INVALID"
        | "AUTH_REQUIRED"
        | "ACCESS_DENIED"
        | "RESOURCE_NOT_FOUND"
        | "RESOURCE_GONE"
        | "RESOURCE_CONFLICT"
        | "UPLOAD_TOO_LARGE"
        | "RATE_LIMITED"
        | "SERVICE_UNAVAILABLE"
        | "INTERNAL_ERROR";
      error?: string;
      /** @enum {string} */
      language: "de" | "en";
      message: string | string[];
      statusCode: number;
    };
    PublishQuoteDto: {
      /** Format: date-time */
      expiresAt?: string | null;
      version: number;
    };
    QuoteBasisPositionResponseDto: {
      basisTitle: string;
      description: string;
      lineId: string;
      quantity: number | null;
      specification: string;
      unit: string;
      unitPrice: number | null;
      vatRate: number;
    };
    QuoteDashboardResponseDto: {
      months: components["schemas"]["QuoteMonthCountResponseDto"][];
      stages: components["schemas"]["QuoteStageCountResponseDto"][];
    };
    QuoteLineDto: {
      confirmed: boolean;
      description: string;
      /** Format: uuid */
      id: string;
      internalNotes: string;
      previousQuantity?: number | null;
      previousUnitPrice?: number | null;
      quantity: number | null;
      specification: string;
      unit: string;
      unitPrice: number | null;
      vatRate: number;
    };
    QuoteMonthCountResponseDto: {
      count: number;
      /** @example 2026-12 */
      month: string;
    };
    QuotePageResponseDto: {
      data: components["schemas"]["QuoteResponseDto"][];
      pagination: components["schemas"]["CursorPaginationMetadataResponseDto"];
    };
    QuoteQueryDto: {
      /**
       * Format: uuid
       * @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records.
       */
      before?: string;
      /**
       * Format: uuid
       * @description UUIDv7 ID of the final record from the previous page
       */
      cursor?: string;
      /** Format: uuid */
      customerId?: string;
      /** @default 10 */
      limit?: number;
      /** Format: uuid */
      projectId?: string;
      search?: string;
      /** @enum {string} */
      stage?: "draft" | "reviewed" | "prepared" | "published";
      /** @enum {string} */
      status?: "active" | "archived" | "all";
      where?: {
        [key: string]: unknown;
      };
    };
    QuoteResponseDto: {
      activePublicationId: string | null;
      basis: components["schemas"]["BasisEvidenceResponseDto"] | null;
      basisPositions?: components["schemas"]["QuoteBasisPositionResponseDto"][];
      complete: boolean;
      createdAt: string;
      /** Format: uuid */
      customerId: string | null;
      description: string;
      gross: number;
      id: string;
      /** @enum {string} */
      language: "de" | "en";
      lines: components["schemas"]["QuoteLineDto"][];
      net: number;
      notes: string;
      organizationId: string;
      /** @description Associated project context, included on reads. */
      project?: components["schemas"]["ProjectReferenceResponseDto"] | null;
      projectId: string | null;
      recipient: components["schemas"]["RecipientResponseDto"] | null;
      reviewed: boolean;
      site: string;
      /** @enum {string} */
      status: "draft" | "reviewed" | "prepared" | "published";
      tax: number;
      title: string;
      updatedAt: string;
      version: number;
    };
    QuoteStageCountResponseDto: {
      count: number;
      /** @enum {string} */
      status: "draft" | "reviewed" | "prepared" | "published";
    };
    ReadingDto: {
      completed: boolean;
      /** Format: uuid */
      lesson: string;
      position: number;
    };
    ReadNoticesDto: {
      /** Format: uuid */
      ids: string[];
    };
    RecipientInputDto: {
      address: string;
      /** Format: email */
      email: string | "";
      name: string;
      phone: string;
      vatId: string;
    };
    RecipientResponseDto: {
      address: string;
      email: string;
      name: string;
      phone: string;
      vatId: string;
    };
    RecordingDto: {
      label: string;
      times: number[];
      url: string;
      voice: string;
    };
    ReplacedDto: {
      /** Format: uuid */
      link: string;
    };
    ReportPageDto: {
      data: components["schemas"]["ReportRowDto"][];
      pagination: components["schemas"]["CursorPaginationMetadataResponseDto"];
      seats: components["schemas"]["SeatTotalsDto"];
    };
    ReportQueryDto: {
      /**
       * Format: uuid
       * @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records.
       */
      before?: string;
      /** Format: uuid */
      course?: string;
      /**
       * Format: uuid
       * @description UUIDv7 ID of the final record from the previous page
       */
      cursor?: string;
      /** Format: uuid */
      expectedTeam?: string;
      /** @default 10 */
      limit?: number;
      /** @enum {string} */
      status?: "new" | "started" | "completed";
    };
    ReportRowDto: {
      /** Format: date-time */
      completedAt: string | null;
      course: string;
      email: string;
      /** Format: uuid */
      id: string;
      /** Format: date-time */
      lastActivity: string | null;
      progress: number;
      /** @enum {string} */
      status: "new" | "started" | "completed";
    };
    RequestSeatsDto: {
      catalogVersion: number;
      course: string;
      quantity: number;
      /** Format: uuid */
      requestId: string;
      /** Format: uuid */
      teamId: string;
    };
    RequirementDto: {
      exercise: boolean;
      /** Format: uuid */
      id: string;
      satisfied: boolean;
      threshold?: number;
      title: string;
    };
    RequirementsDto: {
      completion: components["schemas"]["CompletionDto"] | null;
      requirements: components["schemas"]["RequirementDto"][];
      version: number;
    };
    SaveBrandingDto: {
      /** @example #f5f5f5 */
      accent_color: string;
      company_details: string;
      default_terms?: string;
      /** @enum {string} */
      document_layout?: "classic" | "studio" | "blueprint" | "editorial";
      /** @enum {string} */
      document_locale?: "hu";
      footer_text: string;
      /**
       * Format: uuid
       * @description Omit to keep the logo; null removes it; a UUIDv7 claims a new upload.
       */
      logo_upload_intent_id?: string | null;
      /** @example #171717 */
      primary_color: string;
      /** @example #0a0a0a */
      text_color: string;
    };
    SaveOfferAssociationDto: {
      /** Format: uuid */
      customerId?: string;
      newCustomer?: components["schemas"]["CustomerInputDto"];
      newProjectName?: string;
      newProjectSite?: string;
      /** Format: uuid */
      projectId?: string | null;
      version: number;
    };
    SavePlaybackDto: {
      /** Format: uuid */
      lesson: string;
      offset: number;
      rate: number;
      voice: string;
    };
    SaveQuoteDto: {
      description: string;
      /** @enum {string} */
      language: "de" | "en";
      lines: components["schemas"]["QuoteLineDto"][];
      notes: string;
      recipient?: components["schemas"]["RecipientInputDto"] | null;
      reviewed: boolean;
      site: string;
      title: string;
      version: number;
    };
    SaveReadingDto: {
      complete?: boolean;
      /** Format: uuid */
      lesson: string;
      position: number;
    };
    SeatRequestDto: {
      course: string;
      /** Format: date-time */
      createdAt: string;
      /** Format: uuid */
      id: string;
      quantity: number;
    };
    SeatRequestsPageDto: {
      data: components["schemas"]["SeatRequestDto"][];
      pagination: components["schemas"]["CursorPaginationMetadataResponseDto"];
    };
    SeatTotalsDto: {
      claimed: number;
      purchased: number;
      remaining: number;
    };
    StaffAccessDto: {
      /** @enum {string} */
      action: "support" | "super" | "revoke" | "suspend" | "restore";
      /** Format: uuid */
      userId: string;
    };
    StaffDto: {
      /** @enum {string} */
      role: "support" | "super";
    };
    StudyEntryDto: {
      /** Format: uuid */
      id: string;
      /** @enum {string} */
      kind: "note" | "bookmark";
      position: number;
      text: string;
    };
    StudyLocationDto: {
      /** Format: uuid */
      course: string;
      /** Format: uuid */
      lesson: string;
    };
    StudyPageDto: {
      data: components["schemas"]["StudyEntryDto"][];
      pagination: components["schemas"]["CursorPaginationMetadataResponseDto"];
    };
    StudyTargetDto: {
      /** Format: uuid */
      course: string;
      /** Format: uuid */
      id: string;
      /** Format: uuid */
      lesson: string;
    };
    SupportAccountDto: {
      claims: components["schemas"]["SupportClaimDto"][];
      email: string;
      id: string;
      orders: components["schemas"]["SupportOrdersDto"];
      role: string | null;
      suspended: boolean;
      teams: components["schemas"]["SupportTeamDto"][];
    };
    SupportClaimDto: {
      /** Format: date-time */
      claimedAt: string;
      course: string;
      orderId: string | null;
    };
    SupportOrderDto: {
      course: string;
      /** Format: date-time */
      createdAt: string;
      disabled: boolean;
      id: string;
      quantity: number;
      remaining: number | null;
      status: string;
      team: string | null;
      total: number;
    };
    SupportOrdersDto: {
      data: components["schemas"]["SupportOrderDto"][];
      pagination: components["schemas"]["CursorPaginationMetadataResponseDto"];
    };
    SupportTeamDto: {
      id: string;
      name: string;
      role: string;
    };
    TeamCheckoutDto: {
      catalogVersion: number;
      course: string;
      /**
       * @default completed
       * @enum {string}
       */
      outcome?: "completed" | "failed" | "canceled";
      quantity: number;
      /** Format: uuid */
      requestId: string;
      /** Format: uuid */
      seatRequestId?: string;
      /** Format: uuid */
      teamId: string;
    };
    TeamOrdersPageDto: {
      data: components["schemas"]["OrderDto"][];
      pagination: components["schemas"]["CursorPaginationMetadataResponseDto"];
    };
    TermDto: {
      definition: string;
      term: string;
    };
    TransferDto: {
      /** Format: uuid */
      memberId: string;
      /** Format: uuid */
      teamId: string;
    };
    UpdateCustomerDto: {
      address?: string;
      /** Format: email */
      email?: string | "";
      name?: string;
      phone?: string;
      /** @enum {string} */
      type?: "person" | "company";
      vatId?: string;
      version: number;
    };
    UpdateProjectDto: {
      customerIds?: string[];
      name?: string;
      site?: string;
      version: number;
    };
    UpdateRecipientDto: {
      address: string;
      /** Format: email */
      email: string | "";
      name: string;
      phone: string;
      vatId: string;
      version: number;
    };
    UploadTargetResponseDto: {
      /** Format: date-time */
      expires_at: string;
      headers: {
        [key: string]: string;
      };
      /** @enum {string} */
      method: "PUT";
      /** Format: uuid */
      upload_intent_id: string;
      /** Format: uri */
      url: string;
    };
    VersionDto: {
      version: number;
    };
    WriteStudyDto: {
      /** @enum {string} */
      kind: "note" | "bookmark";
      position: number;
      text: string;
    };
  };
  responses: never;
  parameters: never;
  requestBodies: never;
  headers: never;
  pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
  BrandingsController_get: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["BrandingResponseDto"];
        };
      };
      /** @description Request rejected or service unavailable. */
      default: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ApiErrorResponseDto"];
        };
      };
    };
  };
  BrandingsController_save: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["PatchBrandingDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["BrandingResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Request rejected or service unavailable. */
      default: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ApiErrorResponseDto"];
        };
      };
    };
  };
  PresentationsController_branding: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["BrandingPreviewDto"];
      };
    };
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/pdf": string;
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  BrandingsController_uploadLogo: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["BrandingLogoUploadDto"];
      };
    };
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["UploadTargetResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Request rejected or service unavailable. */
      default: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ApiErrorResponseDto"];
        };
      };
    };
  };
  CatalogController_list: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["CourseSummaryDto"][];
        };
      };
    };
  };
  AssessmentController_history: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        limit?: number;
      };
      header?: never;
      path: {
        course: string;
        task: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["AssessmentHistoryDto"];
        };
      };
    };
  };
  AssessmentController_submit: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        course: string;
        task: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["AssessmentInputDto"];
      };
    };
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["AssessmentResultDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  LicensingController_lesson: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        course: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PilotLessonDto"];
        };
      };
    };
  };
  LearningController_material: {
    parameters: {
      query: {
        expires: string;
        signature: string;
      };
      header?: {
        range?: string;
      };
      path: {
        course: string;
        file: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "audio/mpeg": string;
          "text/plain": string;
          "video/webm": string;
        };
      };
      /** @description Partial content */
      206: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "audio/mpeg": string;
          "text/plain": string;
          "video/webm": string;
        };
      };
    };
  };
  LearningController_playback: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        course: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["SavePlaybackDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PlaybackDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  LearningController_player: {
    parameters: {
      query?: {
        lesson?: string;
      };
      header?: never;
      path: {
        course: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PlayerDto"];
        };
      };
    };
  };
  PracticeController_submit: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        course: string;
        task: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["PracticeInputDto"];
      };
    };
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PracticeResultDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  PracticeController_read: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        course: string;
        id: string;
        task: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PracticeResultDto"];
        };
      };
    };
  };
  LearningController_progress: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        course: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["CourseProgressDto"];
        };
      };
    };
  };
  LearningController_update: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        course: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["SaveReadingDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ReadingDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  StudyController_list: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        limit?: number;
      };
      header?: never;
      path: {
        course: string;
        lesson: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["StudyPageDto"];
        };
      };
    };
  };
  StudyController_create: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        course: string;
        lesson: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["WriteStudyDto"];
      };
    };
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["StudyEntryDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  StudyController_read: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        course: string;
        id: string;
        lesson: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["StudyEntryDto"];
        };
      };
    };
  };
  StudyController_update: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        course: string;
        id: string;
        lesson: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["WriteStudyDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["StudyEntryDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  StudyController_delete: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        course: string;
        id: string;
        lesson: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  BatchesController_list: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["BatchDto"][];
        };
      };
    };
  };
  BatchesController_disable: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        link: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  BatchesController_replace: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        link: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  CertificateController_list: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        credential?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        limit?: number;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["CertificatePageDto"];
        };
      };
    };
  };
  CertificateController_verify: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["CertificateVerificationDto"];
        };
      };
    };
  };
  CertificateController_download: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/pdf": string;
        };
      };
    };
  };
  LicensingController_preview: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        link: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ClaimPreviewDto"];
        };
      };
    };
  };
  LicensingController_claim: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        link: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["ClaimDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["CourseAccessDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  JoinController_mine: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        limit?: number;
        request?: string;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["JoinPageDto"];
        };
      };
    };
  };
  JoinController_apply: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["JoinInputDto"];
      };
    };
    responses: {
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  JoinController_decide: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["JoinDecisionDto"];
      };
    };
    responses: {
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  JoinController_code: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["JoinCodeDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  JoinController_team: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        limit?: number;
        request?: string;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["JoinPageDto"];
        };
      };
    };
  };
  LicensingController_library: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["LibraryEntryDto"][];
        };
      };
    };
  };
  LicensingController_offers: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["CourseSummaryDto"][];
        };
      };
    };
  };
  NoticesController_inbox: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        limit?: number;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["InboxDto"];
        };
      };
    };
  };
  NoticesController_markRead: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["ReadNoticesDto"];
      };
    };
    responses: {
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  NoticesController_status: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["NoticeStatusDto"];
        };
      };
    };
  };
  OrdersController_list: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["OrderDto"][];
        };
      };
    };
  };
  OrdersController_historyForBuyer: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        limit?: number;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["TeamOrdersPageDto"];
        };
      };
    };
  };
  OrdersController_personal: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["CheckoutDto"];
      };
    };
    responses: {
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  OrdersController_receipt: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        requestId: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["OrderDto"];
        };
      };
    };
  };
  OrdersController_pending: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        limit?: number;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["SeatRequestsPageDto"];
        };
      };
    };
  };
  OrdersController_requestSeats: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["RequestSeatsDto"];
      };
    };
    responses: {
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  OrdersController_history: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        limit?: number;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["TeamOrdersPageDto"];
        };
      };
    };
  };
  OrdersController_team: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["TeamCheckoutDto"];
      };
    };
    responses: {
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  OwnershipController_close: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["CloseTeamDto"];
      };
    };
    responses: {
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  OwnershipController_transfer: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["TransferDto"];
      };
    };
    responses: {
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  ReportingController_list: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        course?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        expectedTeam?: string;
        limit?: number;
        status?: "new" | "started" | "completed";
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ReportPageDto"];
        };
      };
    };
  };
  ReportingController_download: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        course?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        expectedTeam?: string;
        limit?: number;
        status?: "new" | "started" | "completed";
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "text/csv": string;
        };
      };
    };
  };
  StaffController_me: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["StaffDto"];
        };
      };
    };
  };
  StaffController_access: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["StaffAccessDto"];
      };
    };
    responses: {
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  StaffController_audit: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        limit?: number;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["AuditPageDto"];
        };
      };
    };
  };
  StaffController_offers: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["CourseSummaryDto"][];
        };
      };
    };
  };
  StaffController_publish: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["PublicationDto"];
      };
    };
    responses: {
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  StaffController_grant: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["GrantDto"];
      };
    };
    responses: {
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  StaffController_lookup: {
    parameters: {
      query: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        email: string;
        limit?: number;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["SupportAccountDto"];
        };
      };
    };
  };
  StaffController_replace: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ReplacedDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  CustomersController_list: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        limit?: number;
        search?: string;
        status?: "active" | "archived" | "all";
        where?: {
          [key: string]: unknown;
        };
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["CustomerPageResponseDto"];
        };
      };
    };
  };
  CustomersController_create: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["CustomerInputDto"];
      };
    };
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["CustomerResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  CustomersController_get: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["CustomerResponseDto"];
        };
      };
    };
  };
  CustomersController_delete: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["VersionDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  CustomersController_update: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["UpdateCustomerDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["CustomerResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  CustomersController_archive: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["ArchiveDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["CustomerResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  CustomersController_bulkArchive: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["BulkArchiveDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["BulkMutationResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  CustomersController_bulkDelete: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["BulkSelectionDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["BulkMutationResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  InquiriesController_submit: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["CreateInquiryDto"];
      };
    };
    responses: {
      /** @description Inquiry saved */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  OrganizationsController_memberActivity: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        limit?: number;
        search?: string;
        status?: "active" | "archived" | "all";
        where?: {
          [key: string]: unknown;
        };
      };
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["MemberActivityPageResponseDto"];
        };
      };
    };
  };
  OrganizationsController_profile: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["OrganizationProfileResponseDto"];
        };
      };
    };
  };
  OrganizationsController_updateProfile: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["PatchOrganizationProfileDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["OrganizationProfileResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  ProjectsController_list: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        customerId?: string;
        limit?: number;
        search?: string;
        status?: "active" | "archived" | "all";
        where?: {
          [key: string]: unknown;
        };
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ProjectPageResponseDto"];
        };
      };
    };
  };
  ProjectsController_create: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["ProjectInputDto"];
      };
    };
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ProjectResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  ProjectsController_get: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ProjectResponseDto"];
        };
      };
    };
  };
  ProjectsController_delete: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["VersionDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  ProjectsController_update: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["UpdateProjectDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ProjectResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  ProjectsController_archive: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["ArchiveDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ProjectResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  ProjectsController_audit: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        limit?: number;
        projectId?: string;
        search?: string;
        status?: "active" | "archived" | "all";
        where?: {
          [key: string]: unknown;
        };
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ProjectAuditPageResponseDto"];
        };
      };
    };
  };
  ProjectsController_bulkArchive: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["BulkArchiveDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["BulkMutationResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  ProjectsController_bulkDelete: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["BulkSelectionDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["BulkMutationResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  ProjectsController_statistics: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ProjectStatisticsResponseDto"];
        };
      };
    };
  };
  PublicOffersController_view: {
    parameters: {
      query?: never;
      header: {
        "x-offer-credential": string;
      };
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PublicOfferResponseDto"];
        };
      };
      410: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PublicOfferUnavailableResponseDto"];
        };
      };
    };
  };
  PublicOffersController_decide: {
    parameters: {
      query?: never;
      header: {
        "x-offer-credential": string;
      };
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["PublicDecisionDto"];
      };
    };
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PublicationDecisionResponseDto"];
        };
      };
      410: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PublicOfferUnavailableResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  PublicOffersController_pdf: {
    parameters: {
      query?: never;
      header: {
        "x-offer-credential": string;
      };
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/pdf": string;
        };
      };
      410: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PublicOfferUnavailableResponseDto"];
        };
      };
    };
  };
  QuotesController_list: {
    parameters: {
      query?: {
        /** @description UUIDv7 ID of the first record on the current page. Use this to fetch newer records. */
        before?: string;
        /** @description UUIDv7 ID of the final record from the previous page */
        cursor?: string;
        customerId?: string;
        limit?: number;
        projectId?: string;
        search?: string;
        stage?: "draft" | "reviewed" | "prepared" | "published";
        status?: "active" | "archived" | "all";
        where?: {
          [key: string]: unknown;
        };
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["QuotePageResponseDto"];
        };
      };
    };
  };
  QuotesController_create: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["CreateQuoteDto"];
      };
    };
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["QuoteResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  QuotesController_get: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["QuoteResponseDto"];
        };
      };
    };
  };
  QuotesController_delete: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["VersionDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["DeleteQuoteResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  QuotesController_save: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["PatchQuoteDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["QuoteResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  PresentationsController_preview: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/pdf": string;
        };
      };
    };
  };
  QuotesController_duplicate: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["MoveQuoteDto"];
      };
    };
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["QuoteResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  QuotesController_addLine: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["VersionDto"];
      };
    };
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["QuoteResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  QuotesController_move: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["MoveQuoteDto"];
      };
    };
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["QuoteResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  QuotesController_prepare: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["PrepareQuoteDto"];
      };
    };
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["QuoteResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  QuotesController_saveOfferAssociation: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["SaveOfferAssociationDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["QuoteResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  PresentationsController_get: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PresentationResponseDto"];
        };
      };
    };
  };
  QuotesController_reassignProject: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["MoveQuoteDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["QuoteResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  PublicationsController_list: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PublicationResponseDto"][];
        };
      };
    };
  };
  PublicationsController_publish: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["PublishQuoteDto"];
      };
    };
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PublicationResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  PublicationsController_revoke: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
        publicationId: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["VersionDto"];
      };
    };
    responses: {
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PublicationResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  QuotesController_recipient: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["PatchRecipientDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["QuoteResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  QuotesController_bulkDelete: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["BulkSelectionDto"];
      };
    };
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["BulkMutationResponseDto"];
        };
      };
      /** @description Rate limit exceeded. Retry after the response delay. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  QuotesController_captureIntent: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["CaptureIntentResponseDto"];
        };
      };
    };
  };
  QuotesController_dashboard: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["QuoteDashboardResponseDto"];
        };
      };
    };
  };
}
