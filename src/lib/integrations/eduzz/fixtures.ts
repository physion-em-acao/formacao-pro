/** Payloads alinhados à documentação oficial (developers.eduzz.com). */

export const invoicePaidFixture = {
  id: "evt_invoice_paid_001",
  event: "myeduzz.invoice_paid",
  data: {
    id: "12345678",
    status: "paid",
    buyer: {
      id: "66677677767",
      name: "Alice Johnson",
      document: "12333333",
      email: "alice.johnson@example.com",
      phone: "555-789-1234",
      cellphone: "555-321-9876",
    },
    items: [
      {
        productId: "P567",
        name: "Formação Pro",
        isBump: false,
      },
    ],
    totalItems: 1,
    paidAt: "2024-01-10T17:45:00.000Z",
    paymentMethod: "creditCard",
    affiliate: null,
    utm: {
      source: "instagram",
      medium: "organic",
      campaign: "formacao_pro",
      content: null,
      term: null,
    },
    transaction: {
      id: "123456",
      key: "chavetransação",
    },
    contract: {
      id: "12345678",
      isUnlimitedInstallments: false,
    },
  },
  sentDate: "2024-01-20T15:00:00.000Z",
};

export const invoiceRefundedFixture = {
  ...invoicePaidFixture,
  id: "evt_invoice_refunded_001",
  event: "myeduzz.invoice_refunded",
  data: {
    ...invoicePaidFixture.data,
    status: "refunded",
    refundedAt: "2024-01-21T15:00:00.000Z",
  },
};

export const invoiceCanceledFixture = {
  ...invoicePaidFixture,
  id: "evt_invoice_canceled_001",
  event: "myeduzz.invoice_canceled",
  data: {
    ...invoicePaidFixture.data,
    status: "canceled",
  },
};

export const contractUpdatedCancellationFixture = {
  id: "evt_contract_updated_001",
  event: "myeduzz.contract_updated",
  data: {
    producer: {
      id: "37296411",
      name: "Next Assinaturas",
      email: "qa-next@eduzz.com",
    },
    products: [
      {
        id: "P567",
        name: "Produto de assinatura",
      },
    ],
    contract: {
      id: "3456",
      status: "canceled",
      trialDays: 0,
    },
    customer: {
      name: "Teste QA Eduzz",
      email: "testeeduzzqa@eduzz.com",
      phone: {
        countryCode: "55",
        areaCode: "15",
        number: "5999999999",
      },
    },
    reason: "cancellation",
  },
  sentDate: "2025-08-15T16:42:10.000Z",
};

export const nutrorEnrollmentFixture = {
  id: "evt_nutror_enrollment_001",
  event: "nutror.enrollment_created",
  data: {
    producer: {
      email: "fulano@eduzz.com",
      name: "Fulano da Silva",
    },
    learner: {
      email: "learner@eduzz.com",
      name: "Ciclano da Silva",
    },
    createdAt: "2023-09-20 17:25:42",
    content: {
      hash: "6b25298f91736fa32da03d986b354c304ee0442d",
      title: "Teste cache invite",
    },
    courses: [
      {
        hash: "6b25298f91736fa32da03d986b354c304ee0442d",
        title: "Título do Curso",
      },
    ],
  },
  sentDate: "2024-02-29T14:33:05.056Z",
};
