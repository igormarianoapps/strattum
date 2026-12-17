import {
  ConnectorGroup,
  DiscrepancyInfo,
  FieldEvidence,
  FieldItem,
  FieldRole,
  LayerType,
  PiiLevel,
  TableItem,
} from '../types/catalog';

export const CONNECTOR_GROUPS: ConnectorGroup[] = ['HubSpot', 'Shopify', 'Stripe', 'ClickUp'];

export const HUBSPOT_TABLES =
  'contacts companies deals hs_tickets owners calls emails meetings notes contact_company_associations deal_contact_associations deal_company_associations ticket_contact_associations ticket_company_associations deal_pipelines ticket_pipelines tasks task_contact_associations task_company_associations task_deal_associations projects project_pipelines project_company_associations project_deal_associations project_contact_associations task_project_associations'.split(
    ' '
  );

export const SHOPIFY_TABLES = ['orders'];
export const STRIPE_TABLES = ['payments'];
export const CLICKUP_TABLES = 'tasks spaces lists members'.split(' ');

const EXTRAS: Record<string, string> = {
  contacts:
    'autorizacao_lgpd cargo__funcao city cnpj_da_empresa company firstname lastname email phone state country postal_code lifecycle_stage owner_id lead_status job_title department source industry score website last_activity_at preferred_language marketing_opt_in first_conversion last_conversion associated_company_id company_size annual_revenue timezone address mobilephone region segment campaign_id last_contact_at last_meeting_at first_visit_at last_visit_at email_opens email_clicks email_bounces total_visits total_deals total_revenue original_source latest_source created_by updated_by last_form title seniority contact_type is_customer is_partner consent_date status account_id full_name notes tags last_campaign country_code currency external_id synced_at archived ',
  orders:
    'contact_id customer_email order_number order_status payment_status_snapshot total_amount currency sales_channel',
  payments:
    'order_id contact_id payment_status payment_method paid_amount fee_amount paid_at payer_email',
  tasks:
    'name description status priority list_id assignee_id due_date start_date completed_at creator_id parent_id tags estimate_minutes time_spent workspace_id archived url',
  spaces: 'name workspace_id color private archived owner_id',
  lists: 'name space_id folder_id status due_date archived owner_id task_count',
  members: 'name email role username active timezone joined_at',
  companies: 'name domain industry city country owner_id revenue employees',
  deals: 'name amount currency stage pipeline_id owner_id close_date probability',
  owners: 'firstname lastname email active',
  emails: 'subject sender recipient status sent_at',
};

const CLICKUP_ACTUAL: Record<string, string> = {
  tasks:
    'id custom_id name description text_content markdown_description status date_created date_updated date_closed date_done archived creator assignees watchers checklists tags parent priority due_date start_date points time_estimate time_spent custom_fields dependencies linked_tasks team_id url sharing permission_level list project folder space',
  spaces:
    'id name color private archived admin_can_manage multiple_assignees statuses features',
  lists:
    'id name content status priority due_date start_date archived override_statuses folder space',
  members:
    'id username email color profilePicture initials role last_active date_joined date_invited',
};

export const PEOPLE: string[] = 'Lia Caio Eva Davi Nina Gael Cora Ana Leo Alice Ivo Téo Alice Luís Paula Lua Maíra Lara'
  .split(' ')
  .map(
    (x, i) =>
      x +
      ' ' +
      'Luz Vale Vila Rios Serra Melo Maia Sá Lima Rosa Prado Dias Martins Santos Cunha Pires Abreu Lopes'.split(
        ' '
      )[i]
  );

const COMPANIES = [
  'Aurora Norte',
  'Cedro Digital',
  'Estúdio Polar',
  'Porto das Flores',
  'Nuvem Azul',
  'Verde Mar',
];

const CITIES =
  'Campinas|Recife|Curitiba|Manaus|Vitória|Salvador|Brasília|Maceió|Belém|Cuiabá|Natal|Joinville|Blumenau|Londrina|Fortaleza|São Luís|Goiânia|Uberlândia|Florianópolis|Belo Horizonte|Porto Alegre|Santos|Rio de Janeiro|São Paulo'.split(
    '|'
  );

export const META_LABELS = ['Descrição', 'Uma linha é', 'Nome de exibição'] as const;

export const PII_OPTIONS: PiiLevel[] = ['Sem PII', 'PII', 'PII sensível', 'Mascarar'];

export const NAV_ITEMS = [
  { id: 'home', label: 'Início', icon: 'house', gapTop: false },
  { id: 'connectors', label: 'Conectores', icon: 'unplug', gapTop: true },
  { id: 'catalog', label: 'Catálogo de Dados', icon: 'gallery-vertical-end', gapTop: false },
  { id: 'semantics', label: 'Semântica', icon: 'book-open-text', gapTop: false },
  { id: 'ontology', label: 'Ontologia', icon: 'waypoints', gapTop: false },
  { id: 'memory', label: 'Memória', icon: 'atom', gapTop: true },
  { id: 'knowledge', label: 'Conhecimento', icon: 'book-open', gapTop: false },
  { id: 'skills', label: 'Skills', icon: 'brain', gapTop: true },
  { id: 'health', label: 'Saúde', icon: 'heart-pulse', gapTop: false },
  { id: 'pipelines', label: 'Pipelines', icon: 'workflow', gapTop: false },
  { id: 'observability', label: 'Observabilidade', icon: 'activity', gapTop: true },
  { id: 'tracing', label: 'Tracing', icon: 'gauge', gapTop: false },
  { id: 'api-keys', label: 'Chaves de API', icon: 'key-round', gapTop: false },
  { id: 'connections', label: 'Conexões', icon: 'link-2', gapTop: false },
  { id: 'usage', label: 'Uso', icon: 'chart-column', gapTop: false },
] as const;

export function fmtNumber(n: number): string {
  return n.toLocaleString('pt-BR');
}

export function shortNumber(n: number): string {
  return n < 1000
    ? String(n)
    : (n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + 'k';
}

export function displayTableName(t: Pick<TableItem, 'source' | 'name' | 'g'>): string {
  return t.source
    ? t.name === t.source.name
      ? `${t.g.toLowerCase()}_${t.name}`
      : t.name
    : t.name;
}

export function tableReference(t: Pick<TableItem, 'source' | 'name' | 'g' | 'l'>): string {
  return `lake.${t.l.toLowerCase()}."${t.source ? '' : `${t.g.toLowerCase()}.`}${displayTableName(t)}"`;
}

export function createTableItem(
  id: number,
  g: ConnectorGroup,
  name: string,
  n: number,
  l: LayerType = 'Raw',
  source: TableItem | null = null
): TableItem {
  const fieldNames = source
    ? source.fields.map((f) => f.name)
    : (
        'id createdAt updatedAt ' +
        (EXTRAS[name] ||
          (name.endsWith('associations')
            ? 'source_id target_id relationship'
            : 'name status owner_id description archived'))
      )
        .trim()
        .split(' ');

  if (g === 'ClickUp' && CLICKUP_ACTUAL[name]) {
    fieldNames.splice(0, fieldNames.length, ...CLICKUP_ACTUAL[name].split(' '));
  }

  const fields: FieldItem[] = fieldNames.map((k, i) => {
    const type =
      g === 'ClickUp'
        ? /^(private|archived|admin_can_manage|multiple_assignees|override_statuses)$/.test(k)
          ? 'boolean'
          : /^(assignees|watchers|checklists|statuses|tags|custom_fields|dependencies|linked_tasks)$/.test(
              k
            )
          ? 'array'
          : /^(status|priority|creator|features|project|list|space|folder|sharing)$/.test(k)
          ? 'object'
          : 'string'
        : /At$|_at$|_date$/.test(k)
        ? 'timestamptz'
        : /^(is_|active|archived|private|marketing_opt)/.test(k)
        ? 'boolean'
        : /^(score|amount|total_|email_opens|probability|revenue|employees)/.test(k)
        ? 'numeric'
        : 'text';

    const desc =
      g === 'ClickUp'
        ? i
          ? k.replaceAll('_', ' ')
          : 'ID'
        : [
            name === 'contacts' ? 'Contact ID' : 'Record ID',
            'Record created date',
            'Record updated date',
          ][i] || k.replaceAll('_', ' ').replace(/^./, (a) => a.toUpperCase());

    const pii: PiiLevel =
      /(^|_)email$|phone$|^firstname$|^lastname$|^full_name$|^cnpj_da_empresa$/.test(k)
        ? 'PII'
        : 'Sem PII';

    let role: FieldRole = 'attribute';
    let relationTarget: string | undefined;
    let roleNote: string | undefined;

    if (i === 0) {
      role = 'pk';
      roleNote = 'Identificador único estrutural da tabela; permanece no contexto por regra estrutural.';
    } else if (k === 'contact_id') {
      role = 'fk';
      relationTarget = 'hubspot.contacts.id';
      roleNote =
        'Chave estrutural de ligação com o contato no HubSpot. Prefira esta coluna em vez de cruzar por e-mail.';
    } else if (k === 'order_id') {
      role = 'fk';
      relationTarget = 'shopify.orders.id';
      roleNote = 'Chave estrutural que conecta o registro financeiro ao pedido na loja virtual.';
    } else if (k === 'associated_company_id') {
      role = 'fk';
      relationTarget = 'hubspot.companies.id';
      roleNote = 'Vincula o contato à respectiva empresa no HubSpot.';
    } else if (k === 'owner_id') {
      role = 'fk';
      relationTarget = 'hubspot.owners.id';
    } else if (k === 'list_id') {
      role = 'fk';
      relationTarget = 'clickup.lists.id';
    } else if (k.endsWith('_id')) {
      role = 'fk';
      roleNote = 'Chave de ligação referencial com outra entidade do catálogo.';
    } else if (k === 'order_status') {
      role = 'status';
      roleNote =
        'Estágio operacional do pedido na loja virtual. Pedido criado ou pendente não garante pagamento; confirme em stripe.payments.payment_status = "paid".';
    } else if (k === 'payment_status_snapshot') {
      role = 'status';
      roleNote =
        'Espelho preliminar no checkout. Para confirmar quem realmente pagou, use stripe.payments.payment_status.';
    } else if (k === 'payment_status') {
      role = 'status';
      roleNote =
        'Status oficial no sistema financeiro (paid, pending, failed, refunded). Apenas "paid" confirma pagamento liquidado.';
    } else if (/^(status|lifecycle_stage|lead_status)$/.test(k)) {
      role = 'status';
      roleNote = 'Campo de estado operacional / etapa do registro.';
    } else if (pii !== 'Sem PII') {
      role = 'pii';
      roleNote =
        k.includes('email')
          ? 'Dado sensível (PII). Mantenha fora do contexto da IA e evite usar como chave de cruzamento entre sistemas.'
          : 'Dado pessoal (PII) que identifica o titular. Recomenda-se manter fora do contexto da IA.';
    } else {
      role = 'attribute';
    }

    const customDescriptions: Record<string, string> = {
      contact_id: 'ID do contato no HubSpot (chave de ligação para cruzar comprador e CRM)',
      customer_email: 'E-mail informado no checkout da loja virtual (PII — não usar como PK/FK)',
      order_number: 'Código público do pedido exibido ao comprador',
      order_status: 'Status do pedido na loja virtual (created, confirmed, pending_payment, canceled)',
      payment_status_snapshot: 'Snapshot preliminar de pagamento no checkout da loja',
      total_amount: 'Valor total bruto do pedido em BRL',
      sales_channel: 'Canal de origem da compra (web, mobile, checkout_link)',
      order_id: 'ID do pedido na loja virtual (chave de ligação para shopify.orders.id)',
      payment_status: 'Status financeiro da transação (paid, pending, failed, refunded)',
      payment_method: 'Meio de pagamento utilizado (credit_card, pix, boleto)',
      paid_amount: 'Valor efetivamente liquidado em BRL (0 quando falho ou pendente)',
      fee_amount: 'Taxa cobrada pelo gateway financeiro em BRL',
      paid_at: 'Data e hora de confirmação do pagamento no financeiro',
      payer_email: 'E-mail do pagador no gateway financeiro (PII)',
    };

    const finalDesc = customDescriptions[k] || desc;

    // Keep email active by default on primary scenario tables so the PII-in-context blocker is visible and actionable,
    // while phone/firstname/lastname start safely out of context to demonstrate protected PII out of context.
    const defaultContextOn = !(
      pii !== 'Sem PII' && !/(^|_)email$/.test(k)
    );

    return {
      name: k,
      on: defaultContextOn,
      type,
      desc: finalDesc,
      aiSuggestedDesc: finalDesc,
      pending: false,
      status: 'accepted',
      pii,
      role,
      relationTarget,
      roleNote,
    };
  });

  const topic =
    (
      {
        contacts: 'um contato comercial',
        orders: 'um pedido realizado na loja virtual',
        payments: 'uma tentativa ou confirmação de pagamento financeiro',
        tasks: 'uma tarefa',
        companies: 'uma empresa',
        deals: 'uma oportunidade',
        members: 'um membro',
        spaces: 'um espaço de trabalho',
        lists: 'uma lista',
        owners: 'um responsável',
      } as Record<string, string>
    )[name] || `um registro de ${name}`;

  const metaStrings = [
    name === 'contacts'
      ? 'Contatos registrados no HubSpot da Aurora Norte, incluindo clientes, parceiros e pessoas que solicitaram uma demonstração. Reúne dados de identificação, localização, origem da campanha e etapa do ciclo comercial. A equipe usa esses dados para acompanhar a conversão de leads, segmentar contas por região e identificar contatos sem atividade recente. O campo id é referenciado por shopify.orders.contact_id e stripe.payments.contact_id.'
      : name === 'orders'
      ? 'Pedidos gerados na loja virtual (Shopify) da Aurora Norte. Cada pedido referencia o contato comprador via contact_id (hubspot.contacts.id) e traz o estágio do pedido em order_status. Atenção: pedidos criados, pendentes ou cancelados aparecem aqui; para confirmar quem realmente pagou, cruze por order_id com stripe.payments e filtre payment_status = "paid".'
      : name === 'payments'
      ? 'Transações processadas no sistema financeiro (Stripe) da Aurora Norte. Vincula-se ao pedido via order_id (shopify.orders.id) e ao contato via contact_id (hubspot.contacts.id). O campo payment_status distingue pagamentos liquidados ("paid") de tentativas falhas, pendentes ou estornadas.'
      : name === 'tasks' && g === 'ClickUp'
      ? 'Tarefas dos espaços de trabalho da Aurora Norte. Inclui prioridade, responsável, prazo e tempo estimado. Use list_id para localizar a lista de origem. Tarefas concluídas continuam nesta tabela e podem ser filtradas pela data de conclusão.'
      : `Dados de ${name.replaceAll('_', ' ')} mantidos no ${g} da Aurora Norte. Cada registro representa ${topic}. Use createdAt e updatedAt para acompanhar a criação e a última alteração.`,
    `Cada linha representa ${topic}, com identificador único em id.`,
    `${name.replaceAll('_', ' ')} · ${g}`,
  ];

  const sampleCols = fieldNames.slice(0, 4).join(', ');
  const pkCol = fieldNames[0] || 'id';

  const metaReasons = [
    name === 'contacts'
      ? `Baseado na estrutura do conector HubSpot, nas ${fields.length} colunas mapeadas (como firstname, email, lifecycle_stage, owner_id) e no vínculo referencial com shopify.orders e stripe.payments.`
      : name === 'orders'
      ? `Inferido pelas colunas de relacionamento (contact_id), valor (total_amount) e status de pedido (order_status) na loja virtual Shopify.`
      : name === 'payments'
      ? `Inferido pelas chaves de ligação (order_id, contact_id) e pelas colunas financeiras (payment_status, paid_amount, paid_at) do sistema Stripe.`
      : name === 'tasks' && g === 'ClickUp'
      ? `Inferido pelo objeto tasks do ClickUp e pelas colunas de acompanhamento (status, priority, due_date, assignee_id e list_id).`
      : `Inferido pelo nome da tabela "${name}" no conector ${g}, pelas ${fields.length} colunas detectadas (${sampleCols}) e pelos campos de auditoria temporal.`,
    `Identificado pela chave primária "${pkCol}" (${
      n > 0 ? `${fmtNumber(n)} registros observados` : 'schema de origem'
    }), indicando granularidade de um registro por linha.`,
    `Formatação amigável gerada automaticamente a partir do identificador "${name}" combinado ao conector ${g}.`,
  ];

  const meta = metaStrings.map((v, i) => {
    const isPending =
      l === 'Raw' && !(name === 'tasks' && g === 'ClickUp') && (i < 2 || name === 'contacts');
    return {
      v,
      aiSuggested: v,
      aiReason: metaReasons[i],
      pending: isPending,
      status: isPending ? ('pending' as const) : ('accepted' as const),
    };
  });

  if (name === 'contacts' && l === 'Raw') {
    const city = fields.find((f) => f.name === 'city');
    if (city) {
      city.desc =
        'Cidade de residência do contato. Campo obrigatório, preenchido em todos os registros.';
      city.aiSuggestedDesc = city.desc;
      city.aiReason =
        'Padrão comum de documentação em CRMs de vendas para o campo "city" em cadastros de contatos, assumindo preenchimento completo de endereço.';
      city.pending = true;
      city.status = 'pending';
    }
    meta[2].pending = false;
    meta[2].status = 'accepted';
  }

  if (name === 'orders' && l === 'Raw') {
    const orderStatus = fields.find((f) => f.name === 'order_status');
    if (orderStatus) {
      orderStatus.desc =
        'Indica o estágio do pedido na loja (created, confirmed, pending_payment, canceled). Requer cruzamento com stripe.payments para confirmar pagamento.';
      orderStatus.aiSuggestedDesc = orderStatus.desc;
      orderStatus.aiReason =
        'Valores distintos observados na loja virtual mostram pedidos sem liquidação financeira.';
      orderStatus.pending = true;
      orderStatus.status = 'pending';
    }
  }

  if (name === 'payments' && l === 'Raw') {
    const paidAt = fields.find((f) => f.name === 'paid_at');
    if (paidAt) {
      paidAt.desc =
        'Data de pagamento no gateway financeiro. Campo obrigatório, preenchido em todos os registros.';
      paidAt.aiSuggestedDesc = paidAt.desc;
      paidAt.aiReason =
        'Convenção comum para timestamps de transações financeiras, assumindo que toda linha foi paga.';
      paidAt.pending = true;
      paidAt.status = 'pending';
    }
  }

  return {
    id,
    g,
    name,
    n,
    l,
    source,
    on: n > 0,
    sync: g === 'HubSpot' || g === 'Shopify' ? 3 : g === 'Stripe' ? 2 : 5,
    fields,
    meta,
  };
}

export function buildInitialTables(): TableItem[] {
  const tables: TableItem[] = [];
  const clickCounts = [1782, 8, 24, 32];
  const hubCounts = [
    964, 518, 247, 0, 12, 45, 5320, 714, 186, 854, 325, 207, 0, 0, 16, 5, 265, 58, 71, 142, 18, 22,
    20, 16, 36, 38,
  ];

  CLICKUP_TABLES.forEach((k, i) => {
    tables.push(createTableItem(tables.length, 'ClickUp', k, clickCounts[i]));
  });
  HUBSPOT_TABLES.forEach((k, i) => {
    tables.push(createTableItem(tables.length, 'HubSpot', k, hubCounts[i]));
  });
  SHOPIFY_TABLES.forEach((k) => {
    tables.push(createTableItem(tables.length, 'Shopify', k, 1420));
  });
  STRIPE_TABLES.forEach((k) => {
    tables.push(createTableItem(tables.length, 'Stripe', k, 1180));
  });

  tables
    .slice()
    .filter((t) => t.n > 0)
    .forEach((t) => {
      tables.push(createTableItem(tables.length, t.g, t.name, t.n, 'Clean', t));
    });

  return tables;
}

const rawDatasetCache = new Map<string, Array<Array<string | number | null>>>();

export function getRawDataset(t: TableItem): Array<Array<string | number | null>> {
  const src = t.source || t;
  const cacheKey = `${src.id}:${src.n}`;
  const cached = rawDatasetCache.get(cacheKey);
  if (cached && cached.length === src.n) return cached;

  const data: Array<Array<string | number | null>> = Array.from({ length: src.n }, (_, i) => {
    const p = PEOPLE[i % PEOPLE.length];
    const pick = <T,>(x: T[]): T => x[i % x.length];
    const date = (offset: number, span: number) =>
      new Date(Date.UTC(2026, 5, 1) + offset + ((i * 9744769) % span)).toISOString();

    const contactIndex = (i * 3) % 964;
    const matchedOrderIndex = i % 1420;
    const matchedOrderContactIndex = (matchedOrderIndex * 3) % 964;
    const isUnpaidPayment = i % 6 === 0 || i % 5 === 0;
    const baseAmount = Number((180 + ((i * 137) % 2400) + (i % 9) * 0.5).toFixed(2));

    const values: Record<string, string | number | null> = {
      id:
        src.name === 'orders'
          ? 701000000001 + i * 101
          : src.name === 'payments'
          ? 801000000001 + i * 131
          : 601000000001 + i * 2123213,
      createdAt: date(0, 130 * 864e5),
      updatedAt: date(145 * 864e5, 51 * 864e5),
      contact_id:
        src.name === 'orders'
          ? i % 15 === 0
            ? null
            : 601000000001 + contactIndex * 2123213
          : src.name === 'payments'
          ? i % 12 === 0
            ? null
            : 601000000001 + matchedOrderContactIndex * 2123213
          : 601000000001 + contactIndex * 2123213,
      order_id: 701000000001 + matchedOrderIndex * 101,
      customer_email:
        i % 14 === 0 ? `pessoal.checkout.${i + 1}@example.com` : `pessoa.${contactIndex + 1}@example.com`,
      payer_email:
        i % 10 === 0 ? `financeiro.${i + 1}@example.com` : `pessoa.${matchedOrderContactIndex + 1}@example.com`,
      order_number: `ORD-${10400 + i}`,
      order_status:
        i % 7 === 0
          ? 'canceled'
          : i % 5 === 0
          ? 'pending_payment'
          : i % 3 === 0
          ? 'confirmed'
          : 'created',
      payment_status_snapshot:
        i % 7 === 0 ? 'canceled' : i % 5 === 0 || i % 4 === 0 ? 'awaiting_payment' : 'paid',
      total_amount: baseAmount,
      sales_channel: pick(['web', 'mobile', 'checkout_link']),
      payment_status:
        i % 6 === 0 ? 'failed' : i % 5 === 0 ? 'pending' : i % 11 === 0 ? 'refunded' : 'paid',
      payment_method: pick(['credit_card', 'pix', 'boleto']),
      paid_amount: isUnpaidPayment ? 0 : baseAmount,
      fee_amount: isUnpaidPayment ? 0 : Number((baseAmount * 0.039).toFixed(2)),
      paid_at: isUnpaidPayment ? null : date(10 * 864e5, 160 * 864e5),
      autorizacao_lgpd: i % 99 === 1 ? 'true' : null,
      cargo__funcao:
        i % 241 === 2 ? ['Analista', 'Gerente', 'Diretor', 'Assistente'][Math.floor(i / 241)] : null,
      city:
        i % 6
          ? null
          : i % 12 === 0
          ? 'Campinas'
          : CITIES[Math.floor(i / 12) % CITIES.length],
      cnpj_da_empresa: i % 9 ? null : '00.000.000/0000-00',
      firstname: p.split(' ')[0],
      lastname: p.split(' ')[1],
      full_name: p,
      email: `pessoa.${i + 1}@example.com`,
      phone: `(00) 00000-${String(i).padStart(4, '0')}`,
      mobilephone: null,
      company: pick(COMPANIES),
      name:
        (
          {
            tasks: pick([
              'Revisar proposta',
              'Validar escopo',
              'Planejar sprint',
              'Atualizar documentação',
              'Testar importação',
            ]),
            spaces: pick([
              'Produto',
              'Operações',
              'Marketing',
              'Dados',
              'Comercial',
              'Design',
              'Engenharia',
              'Suporte',
            ]),
            lists: `${pick(['Sprint', 'Pendências', 'Descoberta', 'Melhorias'])} ${i + 1}`,
            members: p,
            companies: pick(COMPANIES),
            deals: `Contrato ${i + 1}`,
          } as Record<string, string>
        )[src.name] || `Registro ${i + 1}`,
      priority: pick(['Alta', 'Normal', 'Baixa']),
      status: pick(['Aberto', 'Em análise', 'Concluído']),
      role: pick(['admin', 'member', 'guest']),
      username: `user_${i}`,
      timezone: 'America/Sao_Paulo',
      color: pick(['#76B7CC', '#5B3BCE', '#F89063']),
      country: 'Brasil',
      currency: 'BRL',
      lifecycle_stage: pick(['lead', 'customer', 'opportunity']),
      website: `https://empresa${i}.example.com`,
      description: `Acompanhamento de ${pick(COMPANIES)}`,
      source: pick(['Site', 'Indicação', 'Evento']),
      industry: pick(['Serviços', 'Tecnologia', 'Saúde']),
      preferred_language: 'pt-BR',
      department: pick(['Operações', 'Produto', 'Marketing']),
      owner_id: 100 + (i % 12),
    };

    return src.fields.map((f, j) => {
      const k = f.name;
      if (src.g === 'ClickUp') {
        const clickVal: Record<string, string> = {
          custom_id: `CU-${i + 10}`,
          private: String(i % 3 === 0),
          admin_can_manage: 'true',
          multiple_assignees: 'true',
          statuses: '[{"status":"aberto"},{"status":"feito"}]',
          features: '{"time_tracking":true}',
          folder: '{"id":101}',
          space: '{"id":102}',
          initials: p
            .split(' ')
            .map((v) => v[0])
            .join(''),
          date_created: String(1794000000000 + i * 68258),
          date_updated: String(1796000000000 + i * 68258),
          date_joined: String(1786000000000 + i * 60590),
          text_content: String(values.description),
          markdown_description: String(values.description),
          content: String(values.description),
        };
        if (k in clickVal) return clickVal[k];
        if (f.type === 'object') return JSON.stringify({ id: (i % 3) + 1, name: values[k] || k });
        if (f.type === 'array') return '[]';
      }
      if (k in values) return values[k];
      if ((i + j * 7) % 11 < 3) return null;
      return f.type === 'timestamptz'
        ? date(0, 165 * 864e5)
        : f.type === 'boolean'
        ? String((i + j) % 3 === 0)
        : f.type === 'numeric'
        ? (i * 7) % 100
        : k.endsWith('_id')
        ? 100 + (i % 24)
        : k.includes('source')
        ? values.source
        : k.includes('name')
        ? p
        : null;
    });
  });

  rawDatasetCache.set(cacheKey, data);
  return data;
}

export function getDisplayDataset(t: TableItem): Array<Array<string | number | null>> {
  const data = getRawDataset(t);
  if (!t.fields.some((f) => f.pii === 'Mascarar')) return data;
  return data.map((row) =>
    row.map((v, i) => (v != null && t.fields[i].pii === 'Mascarar' ? '••••••••' : v))
  );
}

export function computeFieldEvidence(t: TableItem, fieldIndex: number): FieldEvidence {
  const f = t.fields[fieldIndex];
  const data = getDisplayDataset(t);
  const totalRows = data.length;

  if (totalRows === 0) {
    return {
      totalRows: 0,
      filledCount: 0,
      nullCount: 0,
      fillRate: 0,
      distinctCount: 0,
      isUnique: false,
      semanticType: f.type === 'timestamptz' ? 'data' : f.type === 'numeric' ? 'número' : 'texto',
      topValues: [],
      samples: [],
      discrepancy: f.pending
        ? {
            hasDiscrepancy: true,
            headline: 'Tabela sem dados para validar a sugestão',
            explanation:
              'A tabela está vazia no momento. Carregue os dados antes de confirmar esta descrição sugerida.',
            evidenceSummary: '0 registros disponíveis para verificação.',
          }
        : null,
    };
  }

  const rawValues = data.map((r) => r[fieldIndex]);
  const nonNull = rawValues.filter((v): v is string | number => v != null);
  const filledCount = nonNull.length;
  const nullCount = totalRows - filledCount;
  const fillRate = (100 * filledCount) / totalRows;
  const distinctCount = new Set(nonNull).size;
  const isUnique = filledCount > 0 && distinctCount === filledCount;
  const semanticType: 'número' | 'data' | 'texto' =
    f.type === 'timestamptz'
      ? 'data'
      : typeof nonNull[0] === 'number'
      ? 'número'
      : 'texto';

  let numericStats: FieldEvidence['numericStats'];
  let dateStats: FieldEvidence['dateStats'];
  let topValues: FieldEvidence['topValues'] = [];

  if (filledCount > 0 && semanticType === 'número') {
    const nums = (nonNull as number[]).slice().sort((a, b) => a - b);
    const mid = (nums[Math.floor((filledCount - 1) / 2)] + nums[Math.floor(filledCount / 2)]) / 2;
    numericStats = {
      min: nums[0],
      max: nums[nums.length - 1],
      mean: nums.reduce((a, b) => a + b, 0) / filledCount,
      median: mid,
    };
  } else if (filledCount > 0 && semanticType === 'data') {
    const strs = nonNull.map(String).sort();
    const formatTs = (v: string) => v.slice(0, -1).replace('T', ' ');
    const days = Math.floor((Date.UTC(2026, 11, 15) - Date.parse(strs[strs.length - 1])) / 864e5);
    dateStats = {
      min: formatTs(strs[0]),
      max: formatTs(strs[strs.length - 1]),
      recentLabel: days === 1 ? 'ontem' : `há ${days} dias`,
    };
  }

  if (filledCount > 0) {
    const freq = new Map<string, number>();
    for (const v of nonNull) {
      const s = String(v);
      freq.set(s, 1 + (freq.get(s) || 0));
    }
    topValues = [...freq.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([value, count]) => ({
        value,
        count,
        pct: (100 * count) / filledCount,
      }));
  }

  const samples = rawValues.slice(0, 6).map((v) => (v == null ? '— (nulo)' : String(v)));

  let discrepancy: DiscrepancyInfo | null = null;
  const textToCheck = (f.pending ? f.desc : f.aiSuggestedDesc || '').toLowerCase();
  const claimsAlwaysFilled =
    /obrigat[óo]ri|preenchido em todos|sempre preenchido|nunca nulo|100%/.test(textToCheck);

  if (claimsAlwaysFilled && nullCount > 0) {
    const nullPct = (100 * nullCount) / totalRows;
    discrepancy = {
      hasDiscrepancy: true,
      headline: 'Divergência entre sugestão da IA e dados observados',
      explanation: `A sugestão afirma que "${f.name}" é obrigatório e preenchido em todos os registros, mas ${nullPct.toLocaleString(
        'pt-BR',
        { maximumFractionDigits: 1 }
      )}% dos registros (${fmtNumber(nullCount)} de ${fmtNumber(totalRows)}) estão vazios.`,
      evidenceSummary: `Preenchido em apenas ${fmtNumber(filledCount)} de ${fmtNumber(
        totalRows
      )} linhas (${fillRate.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%).`,
    };
  }

  return {
    totalRows,
    filledCount,
    nullCount,
    fillRate,
    distinctCount,
    isUnique,
    semanticType,
    numericStats,
    dateStats,
    topValues,
    samples,
    discrepancy,
  };
}

export function getPendingCount(t: TableItem): number {
  return [...t.meta, ...t.fields].filter((m) => m.pending).length;
}

export function getTableDiscrepancies(
  t: TableItem
): Array<{ field: FieldItem; index: number; evidence: FieldEvidence }> {
  const results: Array<{ field: FieldItem; index: number; evidence: FieldEvidence }> = [];
  t.fields.forEach((field, index) => {
    if (!field.pending) return;
    const evidence = computeFieldEvidence(t, index);
    if (evidence.discrepancy?.hasDiscrepancy) {
      results.push({ field, index, evidence });
    }
  });
  return results;
}

export function getMetaAiReason(
  t: TableItem,
  meta: Pick<TableItem['meta'][number], 'aiReason'>,
  idx: number
): string {
  if (meta.aiReason) return meta.aiReason;
  const sampleCols = t.fields
    .slice(0, 4)
    .map((f) => f.name)
    .join(', ');
  if (idx === 0) {
    return `Inferido pelo nome "${t.name}" no conector ${t.g} e pelas ${t.fields.length} colunas detectadas (${sampleCols}).`;
  }
  if (idx === 1) {
    const pkCol = t.fields[0]?.name || 'id';
    return `Baseado na chave primária "${pkCol}" (${
      t.n > 0 ? `${fmtNumber(t.n)} linhas observadas` : 'schema de origem'
    }).`;
  }
  return `Formatação automática combinando "${t.name}" com o conector ${t.g}.`;
}

export function getFieldAiReason(t: TableItem, field: FieldItem): string {
  if (field.aiReason) return field.aiReason;
  return `Inferido pelo nome da coluna "${field.name}" (${field.type}) no schema da tabela ${t.g.toLowerCase()}.${displayTableName(
    t
  )}.`;
}

export function isPiiLevel(pii: PiiLevel): boolean {
  return pii !== 'Sem PII';
}

export function isEmailFieldName(name: string): boolean {
  return /(^|_)email$/i.test(name);
}

export interface FieldRoleDisplay {
  role: FieldRole;
  label: string;
  shortLabel: string;
  relationTarget?: string;
  note: string;
}

export function getFieldRoleInfo(
  table: TableItem,
  field: FieldItem,
  index: number
): FieldRoleDisplay {
  const effectiveRole: FieldRole =
    index === 0
      ? 'pk'
      : field.pii !== 'Sem PII'
      ? 'pii'
      : field.role || (field.name.endsWith('_id') ? 'fk' : 'attribute');

  if (effectiveRole === 'pk') {
    return {
      role: 'pk',
      label: 'Chave primária',
      shortLabel: 'Chave primária',
      note:
        field.roleNote ||
        'Identificador único estrutural da tabela; permanece ativo no contexto para a IA.',
    };
  }

  if (effectiveRole === 'fk') {
    return {
      role: 'fk',
      label: 'Chave de ligação',
      shortLabel: field.relationTarget ? `Ligação → ${field.relationTarget}` : 'Chave de ligação',
      relationTarget: field.relationTarget,
      note:
        field.roleNote ||
        'Chave de relacionamento referencial entre tabelas; utilize para cruzamentos seguros.',
    };
  }

  if (effectiveRole === 'status') {
    return {
      role: 'status',
      label:
        table.name === 'payments' || field.name.includes('payment')
          ? 'Status de pagamento'
          : table.name === 'orders'
          ? 'Status de pedido'
          : 'Status / etapa',
      shortLabel:
        table.name === 'payments' || field.name.includes('payment')
          ? 'Status de pagamento'
          : table.name === 'orders'
          ? 'Status de pedido'
          : 'Status',
      note:
        field.roleNote || 'Campo determinante para filtrar o estado real do pedido ou pagamento.',
    };
  }

  if (effectiveRole === 'pii') {
    return {
      role: 'pii',
      label: 'Dado sensível (PII)',
      shortLabel: 'Dado sensível (PII)',
      note:
        field.roleNote ||
        'Dado pessoal sensível; recomenda-se manter fora do contexto da IA e evitar cruzamentos por este campo.',
    };
  }

  const attrLabel =
    table.name === 'contacts'
      ? 'Atributo de contato'
      : table.name === 'orders'
      ? 'Atributo de pedido'
      : table.name === 'payments'
      ? 'Atributo financeiro'
      : 'Atributo de negócio';

  return {
    role: 'attribute',
    label: attrLabel,
    shortLabel: attrLabel,
    note: field.roleNote || 'Atributo descritivo ou métrica complementar desta entidade.',
  };
}
