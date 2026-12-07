import { notifyMetadataChange } from './metadataChanges'
import { invoke as tauriInvoke } from '@tauri-apps/api/core'
import type {
  OphConnectionConfig,
  OphApproval,
  OphDatabase,
  OphModule,
  OphModuleColumn,
  OphServer,
  OphTreeNode,
  MetadataRow,
  TestConnectionResult,
  ValidationItem,
} from '../types/domain'

const connectionConfigKey = 'oph-control-studio.connection-config'

function isDesktopRuntime(): boolean {
  return '__TAURI_INTERNALS__' in window
}

async function invoke<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  if (isDesktopRuntime()) return tauriInvoke<T>(command, args)

  const moduleGuid = String(args?.moduleGuid ?? '')
  const webData: Record<string, unknown> = {
    list_account_info: [],
    list_account_databases: databases,
    list_sub_accounts: [],
    list_sub_account_users: [],
    list_users: [],
    list_all_users: [],
    reset_user_password: undefined,
    add_account: undefined,
    delete_account: undefined,
    list_user_groups: [],
    list_user_info: [],
    list_user_group_modules: [],
    list_modules: modules.map(toModuleRow),
    list_module_tree: modules.map(toModuleRow),
    list_module_column_tree: columns.map(toColumnRow),
    list_module_columns: columns.filter((column) => column.moduleGuid === moduleGuid).map(toColumnRow),
    list_mssql_column_types: [{ coltype: 0, typename: 'nonfield' }],
    list_module_info: modules.filter((module) => module.moduleGuid === moduleGuid).map(toModuleRow),
    list_module_column_info: columns.filter((column) => column.columnGuid === String(args?.columnGuid ?? '')).map(toColumnRow),
    list_child_modules: modules.filter((module) => module.parentModuleGuid === moduleGuid).map(toModuleRow),
    list_module_approvals: approvals.filter((approval) => approval.moduleGuid === moduleGuid),
    list_module_numbering: [],
    list_module_mails: [],
    list_module_statuses: [],
    list_module_status_states: [],
    list_module_theme_pages: [],
    list_module_groups: [],
    list_all_module_groups: [],
    list_module_group_info: [],
    list_themes: [],
    list_theme_pages: [],
    list_menus: [],
    list_menu_submenus: [],
    list_parameters: [],
    list_parameter_values: [],
    list_widgets: [],
    list_mail_profiles: [],
    list_translator_words: [],
    save_metadata_row: undefined,
    delete_metadata_row: undefined,
    list_copy_targets: [],
    list_copy_accounts: [],
    copy_metadata_rows: 0,
    run_query: [],
  }

  return (webData[command] ?? []) as T
}

const servers: OphServer[] = [
  {
    id: 'srv-prod',
    name: 'Production OPH',
    host: '10.10.1.20',
    port: 1433,
    authType: 'sql',
    defaultDatabase: 'oph_core',
    username: 'oph_admin',
    trustServerCertificate: true,
    encrypt: true,
    status: 'online',
    databases: 18,
    lastChecked: '2 minutes ago',
  },
  {
    id: 'srv-staging',
    name: 'Staging OPH',
    host: 'staging-sql.local',
    port: 1433,
    authType: 'windows',
    defaultDatabase: 'oph_core',
    trustServerCertificate: true,
    encrypt: false,
    status: 'warning',
    databases: 7,
    lastChecked: '14 minutes ago',
  },
  {
    id: 'srv-archive',
    name: 'Archive Node',
    host: '172.16.8.44',
    port: 1433,
    authType: 'sql',
    defaultDatabase: 'oph_core',
    username: 'readonly',
    trustServerCertificate: false,
    encrypt: true,
    status: 'offline',
    databases: 4,
    lastChecked: '1 hour ago',
  },
]

const databases: OphDatabase[] = [
  {
    id: 'db-core',
    name: 'oph_core',
    databaseName: 'oph_core',
    serverId: 'srv-prod',
    type: 'core',
    status: 'healthy',
    modules: 128,
    size: '14.2 GB',
    updatedAt: 'Today 09:42',
  },
  {
    id: 'db-finance',
    name: 'oph_account_finance',
    databaseName: 'oph_account_finance',
    serverId: 'srv-prod',
    type: 'account',
    status: 'healthy',
    modules: 38,
    size: '6.8 GB',
    updatedAt: 'Today 09:30',
  },
  {
    id: 'db-hr',
    name: 'oph_account_hr',
    databaseName: 'oph_account_hr',
    serverId: 'srv-prod',
    type: 'account',
    status: 'needs-review',
    modules: 24,
    size: '3.1 GB',
    updatedAt: 'Yesterday 18:10',
  },
  {
    id: 'db-event',
    name: 'oph_eventdb_preview',
    databaseName: 'oph_eventdb_preview',
    serverId: 'srv-staging',
    type: 'eventdb',
    status: 'needs-review',
    modules: 0,
    size: '860 MB',
    updatedAt: 'Yesterday 15:22',
  },
]

const modules: OphModule[] = [
  {
    moduleGuid: 'mod-invoice',
    accountGuid: 'acct-finance',
    moduleId: 'FIN.INVOICE',
    description: 'Customer Invoice',
    settingMode: 'transaction',
    accountDbGuid: 'db-finance',
    orderNo: 10,
    needLogin: true,
    themePageGuid: 'theme-finance-form',
    moduleStatusGuid: 'active',
    moduleGroupGuid: 'finance',
    columns: 42,
    approvals: 3,
    numbering: 'INV/{yyyy}/{MM}/####',
  },
  {
    moduleGuid: 'mod-payment',
    accountGuid: 'acct-finance',
    moduleId: 'FIN.PAYMENT',
    description: 'Payment Receipt',
    settingMode: 'transaction',
    accountDbGuid: 'db-finance',
    parentModuleGuid: 'mod-invoice',
    orderNo: 20,
    needLogin: true,
    themePageGuid: 'theme-finance-form',
    moduleStatusGuid: 'active',
    moduleGroupGuid: 'finance',
    columns: 31,
    approvals: 2,
    numbering: 'PAY/{yyyy}/{MM}/####',
  },
  {
    moduleGuid: 'mod-employee',
    accountGuid: 'acct-hr',
    moduleId: 'HR.EMPLOYEE',
    description: 'Employee Master',
    settingMode: 'master',
    accountDbGuid: 'db-hr',
    orderNo: 5,
    needLogin: true,
    themePageGuid: 'theme-master-detail',
    moduleStatusGuid: 'review',
    moduleGroupGuid: 'human-resource',
    columns: 56,
    approvals: 1,
    numbering: 'EMP/####',
  },
]

const columns: OphModuleColumn[] = [
  {
    columnGuid: 'col-invoice-no',
    moduleGuid: 'mod-invoice',
    colKey: 'InvoiceNo',
    colType: 'nvarchar',
    titleCaption: 'Invoice No',
    colOrder: 10,
    colLength: 40,
  },
  {
    columnGuid: 'col-customer',
    moduleGuid: 'mod-invoice',
    colKey: 'CustomerGUID',
    colType: 'uniqueidentifier',
    titleCaption: 'Customer',
    colOrder: 20,
    colLength: 16,
  },
  {
    columnGuid: 'col-total',
    moduleGuid: 'mod-invoice',
    colKey: 'GrandTotal',
    colType: 'decimal',
    titleCaption: 'Grand Total',
    colOrder: 90,
    colLength: 18,
  },
]

const approvals: OphApproval[] = [
  {
    approvalGuid: 'appr-fin-spv',
    moduleGuid: 'mod-invoice',
    approvalGroupGuid: 'Finance Supervisor',
    level: 1,
    sqlFilter: 'GrandTotal <= 10000000',
    zoneGroup: 'FIN-JKT',
  },
  {
    approvalGuid: 'appr-fin-mgr',
    moduleGuid: 'mod-invoice',
    approvalGroupGuid: 'Finance Manager',
    upperGroupGuid: 'Finance Supervisor',
    level: 2,
    sqlFilter: 'GrandTotal > 10000000',
    zoneGroup: 'FIN-ID',
  },
]

const validations: ValidationItem[] = [
  {
    id: 'val-cert',
    severity: 'warning',
    title: 'Certificate trust is enabled',
    detail: 'Production OPH uses trustServerCertificate. Review before rollout.',
  },
  {
    id: 'val-hr-status',
    severity: 'info',
    title: 'Module status needs review',
    detail: 'HR.EMPLOYEE is marked review and should be validated before migration.',
  },
  {
    id: 'val-eventdb',
    severity: 'warning',
    title: 'EventDB preview is incomplete',
    detail: 'EventDB has no migrated modules yet.',
  },
]

function toModuleRow(module: OphModule): MetadataRow {
  return {
    moduleguid: module.moduleGuid,
    accountguid: module.accountGuid,
    moduleid: module.moduleId,
    moduledescription: module.description,
    settingmode: module.settingMode === 'master' ? 1 : 4,
    accountdbguid: module.accountDbGuid,
    parentmoduleguid: module.parentModuleGuid ?? '',
    orderno: module.orderNo,
    needlogin: module.needLogin,
    themepageguid: module.themePageGuid ?? '',
    modulestatusguid: module.moduleStatusGuid,
    modulegroupguid: module.moduleGroupGuid,
  }
}

function toColumnRow(column: OphModuleColumn): MetadataRow {
  return {
    columnguid: column.columnGuid,
    moduleguid: column.moduleGuid,
    colkey: column.colKey,
    coltype: column.colType,
    titlecaption: column.titleCaption,
    colorder: column.colOrder,
    collength: column.colLength,
  }
}

function getAccountId(database: OphDatabase): string {
  const [, accountId] = database.id.split(':')
  return accountId || database.name
}

const moduleCategories = [
  { key: 'core', label: 'Core', settingMode: 0 },
  { key: 'master', label: 'Master', settingMode: 1 },
  { key: 'transaction', label: 'Transaction', settingMode: 4 },
  { key: 'report', label: 'Report', settingMode: 5 },
  { key: 'blank', label: 'Blank', settingMode: 6 },
  { key: 'view', label: 'View', settingMode: 7 },
]

const moduleActions = ['Columns', 'Children', 'Approvals', 'Numbering', 'Mails']

function buildModuleNode(
  database: OphDatabase,
  accountId: string,
  module: MetadataRow,
  moduleRows: MetadataRow[] = [],
  columnRows: MetadataRow[] = [],
  actionLabels: string[] = moduleActions,
  visitedModuleGuids = new Set<string>(),
): OphTreeNode {
  const moduleGuid = String(module.moduleguid ?? '')
  const moduleId = String(module.moduleid ?? moduleGuid)
  const settingMode = Number(module.settingmode)
  const columns = columnRows.filter((column) => String(column.moduleguid ?? '') === moduleGuid)
  const nextVisitedModuleGuids = new Set([...visitedModuleGuids, moduleGuid])
  const childModules = moduleRows.filter((childModule) => {
    const childModuleGuid = String(childModule.moduleguid ?? '')
    return String(childModule.parentmoduleguid ?? '') === moduleGuid && !nextVisitedModuleGuids.has(childModuleGuid)
  })

  return {
    id: `${database.id}:module:${moduleGuid}`,
    label: moduleId,
    kind: 'module',
    description: String(module.moduledescription ?? ''),
    searchText: String(module.searchtext ?? ''),
    accountId,
    databaseName: database.databaseName,
    databaseId: database.id,
    moduleGuid,
    settingMode,
    children: actionLabels.map((action) => {
      const isColumns = action === 'Columns'
      const isChildren = action === 'Children'

      return {
        id: `${database.id}:module:${moduleGuid}:${action.toLowerCase()}`,
        label: action,
        kind: 'module-action' as const,
        accountId,
        databaseName: database.databaseName,
        databaseId: database.id,
        moduleGuid,
        settingMode,
        children: isColumns
          ? columns.map((column) => ({
              id: `${database.id}:module:${moduleGuid}:columns:${String(column.columnguid ?? column.colkey ?? '')}`,
              label: String(column.colkey ?? ''),
              kind: 'module-column' as const,
              searchText: String(column.searchtext ?? ''),
              accountId,
              databaseName: database.databaseName,
              databaseId: database.id,
              moduleGuid,
              columnGuid: String(column.columnguid ?? ''),
              settingMode,
            }))
          : isChildren
            ? childModules.map((childModule) =>
                buildModuleNode(
                  database,
                  accountId,
                  childModule,
                  moduleRows,
                  columnRows,
                  ['Columns', 'Children'],
                  nextVisitedModuleGuids,
                ),
              )
          : undefined,
      }
    }),
  }
}

function buildDatabaseChildren(
  database: OphDatabase,
  moduleRows: MetadataRow[] = [],
  columnRows: MetadataRow[] = [],
  subAccountRows: MetadataRow[] = [],
  themeRows: MetadataRow[] = [],
  userRows: MetadataRow[] = [],
  userGroupRows: MetadataRow[] = [],
  menuRows: MetadataRow[] = [],
  subAccountUserRows: MetadataRow[] = [],
  parameterRows: MetadataRow[] = [],
  moduleStatusRows: MetadataRow[] = [],
  moduleGroupRows: MetadataRow[] = [],
  accountDatabaseRows: MetadataRow[] = [],
): OphTreeNode[] {
  const accountId = getAccountId(database)

  function buildSubAccountNode(account: MetadataRow, visitedAccountGuids = new Set<string>()): OphTreeNode {
    const accountGuid = String(account.accountguid ?? '')
    const childAccountId = String(account.accountid ?? accountGuid)
    const nextVisitedAccountGuids = new Set([...visitedAccountGuids, accountGuid])
    const childAccounts = subAccountRows.filter((childAccount) => {
      const childAccountGuid = String(childAccount.accountguid ?? '')
      return String(childAccount.parentaccountguid ?? '') === accountGuid && !nextVisitedAccountGuids.has(childAccountGuid)
    })
    const users = subAccountUserRows.filter((user) => String(user.accountguid ?? '') === accountGuid)

    return {
      id: `${database.id}:account:sub-account:${accountGuid || childAccountId}`,
      label: childAccountId,
      kind: 'account',
      description: String(account.accountpath ?? ''),
      accountId: childAccountId,
      databaseName: database.databaseName,
      databaseId: database.id,
      children: [
        {
          id: `${database.id}:account:sub-account:${accountGuid}:users`,
          label: 'Users',
          kind: 'security',
          accountId: childAccountId,
          databaseName: database.databaseName,
          databaseId: database.id,
          children: users.map((user) => {
            const userGuid = String(user.userguid ?? '')
            const userId = String(user.userid ?? userGuid)

            return {
              id: `${database.id}:account:sub-account:${accountGuid}:user:${userGuid || userId}`,
              label: userId,
              kind: 'security-user' as const,
              description: String(user.username ?? ''),
              accountId: childAccountId,
              databaseName: database.databaseName,
              databaseId: database.id,
              userGuid,
            }
          }),
        },
        ...childAccounts.map((childAccount) => buildSubAccountNode(childAccount, nextVisitedAccountGuids)),
      ],
    }
  }

  const childAccountGuids = new Set(subAccountRows.map((account) => String(account.accountguid ?? '')))
  const rootSubAccounts = subAccountRows.filter((account) => !childAccountGuids.has(String(account.parentaccountguid ?? '')))

  return [
    {
      id: `${database.id}:modules`,
      label: 'Modules',
      kind: 'modules',
      accountId,
      databaseName: database.databaseName,
      databaseId: database.id,
      children: [
        ...moduleCategories.map((category) => ({
          id: `${database.id}:modules:${category.key}`,
          label: category.label,
          kind: 'module-category' as const,
          accountId,
          databaseName: database.databaseName,
          databaseId: database.id,
          settingMode: category.settingMode,
          children: moduleRows
            .filter((module) => {
              return Number(module.settingmode) === category.settingMode && isRootModule(module)
            })
            .map((module) => buildModuleNode(database, accountId, module, moduleRows, columnRows)),
        })),
        {
          id: `${database.id}:modules:status`,
          label: 'Module Status',
          kind: 'module-category',
          accountId,
          databaseName: database.databaseName,
          databaseId: database.id,
          children: moduleStatusRows.map((status) => ({
            id: `${database.id}:modules:status:${String(status.modulestatusguid ?? status.modulestatusname ?? '')}`,
            label: String(status.modulestatusname ?? status.modulestatusguid ?? ''),
            kind: 'module-category' as const,
            description: String(status.modulestatusdescription ?? ''),
            accountId,
            databaseName: database.databaseName,
            databaseId: database.id,
            moduleStatusGuid: String(status.modulestatusguid ?? ''),
          })),
        },
        {
          id: `${database.id}:modules:groups`, label: 'Module Groups', kind: 'module-category', accountId, databaseName: database.databaseName, databaseId: database.id,
          children: moduleGroupRows.map((group) => ({
            id: `${database.id}:modules:groups:${String(group.modulegroupguid ?? '')}`,
            label: String(group.modulegroupid ?? group.modulegroupname ?? ''),
            description: String(group.modulegroupdescription ?? ''),
            kind: 'module-category' as const,
            accountId,
            databaseName: database.databaseName,
            databaseId: database.id,
            moduleGroupGuid: String(group.modulegroupguid ?? ''),
          })),
        },
      ],
    },
    {
      id: `${database.id}:security`,
      label: 'Security',
      kind: 'security',
      accountId,
      databaseName: database.databaseName,
      databaseId: database.id,
      children: [
        {
          id: `${database.id}:security:users`,
          label: 'Users',
          kind: 'security',
          accountId,
          databaseName: database.databaseName,
          databaseId: database.id,
          children: userRows.map((user) => ({
            id: `${database.id}:security:user:${String(user.userguid ?? user.userid ?? '')}`,
            label: String(user.userid ?? ''),
            kind: 'security-user' as const,
            description: String(user.username ?? ''),
            accountId,
            databaseName: database.databaseName,
            databaseId: database.id,
            userGuid: String(user.userguid ?? ''),
          })),
        },
        {
          id: `${database.id}:security:user-groups`,
          label: 'User Groups',
          kind: 'security',
          accountId,
          databaseName: database.databaseName,
          databaseId: database.id,
          children: userGroupRows.map((group) => ({
            id: `${database.id}:security:user-group:${String(group.ugroupguid ?? group.groupid ?? '')}`,
            label: String(group.groupid ?? ''),
            kind: 'security-group' as const,
            description: String(group.groupdescription ?? ''),
            accountId,
            databaseName: database.databaseName,
            databaseId: database.id,
            userGroupGuid: String(group.ugroupguid ?? ''),
          })),
        },
      ],
    },
    {
      id: `${database.id}:interface`,
      label: 'Interface',
      kind: 'interface',
      accountId,
      databaseName: database.databaseName,
      databaseId: database.id,
      children: [
        {
          id: `${database.id}:interface:themes`,
          label: 'Themes',
          kind: 'interface',
          accountId,
          databaseName: database.databaseName,
          databaseId: database.id,
          children: themeRows.map((theme) => ({
            id: `${database.id}:interface:theme:${String(theme.themeguid ?? theme.themecode ?? '')}`,
            label: String(theme.themecode ?? theme.themename ?? ''),
            kind: 'theme' as const,
            description: String(theme.themename ?? ''),
            accountId,
            databaseName: database.databaseName,
            databaseId: database.id,
            themeGuid: String(theme.themeguid ?? ''),
          })),
        },
        {
          id: `${database.id}:interface:menus`,
          label: 'Menus',
          kind: 'interface',
          accountId,
          databaseName: database.databaseName,
          databaseId: database.id,
          children: menuRows.map((menu) => ({
            id: `${database.id}:interface:menu:${String(menu.menuid ?? '')}`,
            label: String(menu.menucode ?? menu.menudescription ?? ''),
            kind: 'menu' as const,
            description: String(menu.menudescription ?? ''),
            accountId,
            databaseName: database.databaseName,
            databaseId: database.id,
            menuGuid: String(menu.menuid ?? ''),
          })),
        },
        { id: `${database.id}:interface:translator`, label: 'Translator', kind: 'interface', accountId, databaseName: database.databaseName, databaseId: database.id },
      ],
    },
    {
      id: `${database.id}:account`,
      label: 'Account',
      kind: 'account',
      accountId,
      databaseName: database.databaseName,
      databaseId: database.id,
      children: [
        {
          id: `${database.id}:account:sub-accounts`,
          label: 'Sub Accounts',
          kind: 'account',
          accountId,
          databaseName: database.databaseName,
          databaseId: database.id,
          children: rootSubAccounts.map((account) => buildSubAccountNode(account)),
        },
        {
          id: `${database.id}:account:databases`,
          label: 'Databases',
          kind: 'account',
          accountId,
          databaseName: database.databaseName,
          databaseId: database.id,
          children: accountDatabaseRows.map((row) => ({
            id: `${database.id}:account:database:${String(row.accountdbguid ?? row.databasename)}`,
            label: String(row.databasename ?? ''),
            kind: 'physical-database' as const,
            accountId,
            databaseName: database.databaseName,
            databaseId: database.id,
            serverId: database.serverId,
          })),
        },
        {
          id: `${database.id}:account:parameters`,
          label: 'Parameters',
          kind: 'account',
          accountId,
          databaseName: database.databaseName,
          databaseId: database.id,
          children: parameterRows.map((parameter) => ({
            id: `${database.id}:account:parameter:${String(parameter.parameterguid ?? parameter.parameterid ?? '')}`,
            label: String(parameter.parameterid ?? ''),
            kind: 'parameter' as const,
            description: String(parameter.parameterdescription ?? ''),
            accountId,
            databaseName: database.databaseName,
            databaseId: database.id,
            parameterGuid: String(parameter.parameterguid ?? ''),
          })),
        },
        { id: `${database.id}:account:widgets`, label: 'Widgets', kind: 'account', accountId, databaseName: database.databaseName, databaseId: database.id },
        { id: `${database.id}:account:mail`, label: 'Mail', kind: 'account', accountId, databaseName: database.databaseName, databaseId: database.id },
      ],
    },
  ]
}

function buildTree(
  config: OphConnectionConfig,
  discoveredDatabases: OphDatabase[],
  moduleRowsByDatabaseId: Record<string, MetadataRow[]> = {},
  columnRowsByDatabaseId: Record<string, MetadataRow[]> = {},
  subAccountRowsByDatabaseId: Record<string, MetadataRow[]> = {},
  themeRowsByDatabaseId: Record<string, MetadataRow[]> = {},
  userRowsByDatabaseId: Record<string, MetadataRow[]> = {},
  userGroupRowsByDatabaseId: Record<string, MetadataRow[]> = {},
  menuRowsByDatabaseId: Record<string, MetadataRow[]> = {},
  subAccountUserRowsByDatabaseId: Record<string, MetadataRow[]> = {},
  parameterRowsByDatabaseId: Record<string, MetadataRow[]> = {},
  moduleStatusRowsByDatabaseId: Record<string, MetadataRow[]> = {},
  moduleGroupRowsByDatabaseId: Record<string, MetadataRow[]> = {},
  accountDatabaseRowsByDatabaseId: Record<string, MetadataRow[]> = {},
): OphTreeNode {
  return {
    id: 'servers',
    label: 'Servers',
    kind: 'root',
    children: config.servers.map((server) => ({
      id: server.id,
      label: server.name,
      kind: 'server',
      description: `${server.host}:${server.port}`,
      status: server.status,
      serverId: server.id,
      children: discoveredDatabases
        .filter((database) => database.serverId === server.id)
        .map((database) => ({
          id: database.id,
          label: database.name,
          kind: 'database',
          description:
            database.updatedAt === 'Default database'
              ? 'Default database'
              : 'Account database from OPH core',
          status: database.status,
          serverId: server.id,
          databaseId: database.id,
          accountId: getAccountId(database),
          databaseName: database.databaseName,
          children: buildDatabaseChildren(
            database,
            moduleRowsByDatabaseId[database.id] ?? [],
            columnRowsByDatabaseId[database.id] ?? [],
            subAccountRowsByDatabaseId[database.id] ?? [],
            themeRowsByDatabaseId[database.id] ?? [],
            userRowsByDatabaseId[database.id] ?? [],
            userGroupRowsByDatabaseId[database.id] ?? [],
            menuRowsByDatabaseId[database.id] ?? [],
            subAccountUserRowsByDatabaseId[database.id] ?? [],
            parameterRowsByDatabaseId[database.id] ?? [],
            moduleStatusRowsByDatabaseId[database.id] ?? [],
            moduleGroupRowsByDatabaseId[database.id] ?? [],
            accountDatabaseRowsByDatabaseId[database.id] ?? [],
          ),
        })),
    })),
  }
}

function buildFallbackTree(config: OphConnectionConfig): OphTreeNode {
  return {
    id: 'servers',
    label: 'Servers',
    kind: 'root',
    children: config.servers.map((server) => ({
      id: server.id,
      label: server.name,
      kind: 'server',
      description: `${server.host}:${server.port}`,
      status: 'offline',
      serverId: server.id,
      children: [],
    })),
  }
}

async function loadConnectionConfig(): Promise<OphConnectionConfig | null> {
  if (!isDesktopRuntime()) {
    const savedConfig = window.localStorage.getItem(connectionConfigKey)
    return savedConfig ? JSON.parse(savedConfig) as OphConnectionConfig : null
  }

  try {
    return await invoke<OphConnectionConfig | null>('load_connection_config')
  } catch {
    return null
  }
}

async function saveConnectionConfig(config: OphConnectionConfig, testConnection = true): Promise<OphConnectionConfig> {
  if (!isDesktopRuntime()) {
    window.localStorage.setItem(connectionConfigKey, JSON.stringify(config))
    return config
  }

  try {
    return await invoke<OphConnectionConfig>('save_connection_config', { config, testConnection })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (message.includes('__TAURI') || message.includes('invoke')) {
      throw new Error('Run the desktop app to test and save a real database connection.')
    }
    throw new Error(message)
  }
}

async function clearConnectionConfig(): Promise<void> {
  if (isDesktopRuntime()) {
    await invoke('delete_connection_config')
  } else {
    window.localStorage.removeItem(connectionConfigKey)
  }
}

async function testConnection(server: OphServer): Promise<TestConnectionResult> {
  if (!isDesktopRuntime()) {
    return {
      success: true,
      message: `Web demo ready for ${server.name}. Live database access requires the OPH web API.`,
      serverName: server.name,
    }
  }

  try {
    return await invoke<TestConnectionResult>('test_connection', { server })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (message.includes('__TAURI') || message.includes('invoke')) {
      return {
        success: false,
        message: 'Run the desktop app to test a real database connection.',
        serverName: server.name,
      }
    }
    throw new Error(message)
  }
}

async function listOphDatabases(config: OphConnectionConfig): Promise<OphDatabase[]> {
  if (!isDesktopRuntime()) {
    const selectedServerId = config.selectedServerId ?? config.servers[0]?.id
    return databases
      .filter((database) => database.serverId === selectedServerId)
      .map((database) => ({ ...database, serverId: selectedServerId ?? database.serverId }))
  }

  try {
    return await invoke<OphDatabase[]>('list_oph_databases', { config })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (message.includes('__TAURI') || message.includes('invoke')) {
      throw new Error('Run the desktop app to load OPH databases from SQL Server.')
    }
    throw new Error(message)
  }
}

async function addAccount(config: OphConnectionConfig, serverId: string, accountId: string): Promise<void> {
  return invoke<void>('add_account', { config, serverId, accountId })
}

async function deleteAccount(config: OphConnectionConfig, serverId: string, accountId: string): Promise<void> {
  return invoke<void>('delete_account', { config, serverId, accountId })
}

async function listAccountInfo(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_account_info', { config, accountId, databaseName })
}

async function listAccountDatabases(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_account_databases', { config, accountId, databaseName })
}

async function listDatabaseBackups(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_database_backups', { config, accountId, databaseName })
}

async function deleteDatabaseBackup(config: OphConnectionConfig, backupKey: string, backupBucket?: string): Promise<void> {
  return invoke<void>('delete_database_backup', { config, backupKey, backupBucket })
}

async function restoreDatabaseBackup(config: OphConnectionConfig, backupKey: string, targetDatabaseName: string, backupBucket?: string): Promise<void> {
  return invoke<void>('restore_database_backup', { config, backupKey, targetDatabaseName, backupBucket })
}

async function listSubAccounts(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_sub_accounts', { config, accountId, databaseName })
}

async function listSubAccountUsers(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_sub_account_users', { config, accountId, databaseName })
}
async function listUsers(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_users', { config, accountId, databaseName })
}

async function listAllUsers(config: OphConnectionConfig, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_all_users', { config, databaseName })
}

async function resetUserPassword(
  config: OphConnectionConfig,
  databaseName: string,
  accountId: string,
  userGuid: string,
  userId: string,
  newPassword: string,
): Promise<void> {
  return invoke<void>('reset_user_password', { config, databaseName, accountId, userGuid, userId, newPassword })
}

async function listUserGroups(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_user_groups', { config, accountId, databaseName })
}

async function listUserInfo(config: OphConnectionConfig, _accountId: string, databaseName: string, userGuid: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_user_info', { config, databaseName, userGuid })
}

async function listUserGroupModules(config: OphConnectionConfig, _accountId: string, databaseName: string, userGroupGuid: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_user_group_modules', { config, databaseName, userGroupGuid })
}

async function listModulesBySettingMode(
  config: OphConnectionConfig,
  accountId: string,
  databaseName: string,
  settingMode: number,
): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_modules', { config, accountId, databaseName, settingMode })
}

// Category lists show roots; retain the full list for detail editors and lookups.
async function listRootModulesBySettingMode(
  config: OphConnectionConfig,
  accountId: string,
  databaseName: string,
  settingMode: number,
): Promise<MetadataRow[]> {
  const rows = await listModulesBySettingMode(config, accountId, databaseName, settingMode)
  return rows.filter(isRootModule)
}

function isRootModule(row: MetadataRow): boolean {
  const parentKey = Object.keys(row).find((key) => key.toLowerCase() === 'parentmoduleguid')
  return String(parentKey ? row[parentKey] ?? '' : '').trim() === ''
}

async function listModuleTree(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_module_tree', { config, accountId, databaseName })
}

async function listModuleColumnTree(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_module_column_tree', { config, accountId, databaseName })
}

async function listModuleColumns(config: OphConnectionConfig, _accountId: string, databaseName: string, moduleGuid: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_module_columns', { config, databaseName, moduleGuid })
}

async function listMssqlColumnTypes(config: OphConnectionConfig, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_mssql_column_types', { config, databaseName })
}

async function listModuleInfo(config: OphConnectionConfig, _accountId: string, databaseName: string, moduleGuid: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_module_info', { config, databaseName, moduleGuid })
}

async function listModuleColumnInfo(config: OphConnectionConfig, _accountId: string, databaseName: string, columnGuid: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_module_column_info', { config, databaseName, columnGuid })
}

async function listChildModules(config: OphConnectionConfig, _accountId: string, databaseName: string, moduleGuid: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_child_modules', { config, databaseName, moduleGuid })
}

async function listModuleApprovals(config: OphConnectionConfig, _accountId: string, databaseName: string, moduleGuid: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_module_approvals', { config, databaseName, moduleGuid })
}

async function listModuleNumbering(config: OphConnectionConfig, _accountId: string, databaseName: string, moduleGuid: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_module_numbering', { config, databaseName, moduleGuid })
}

async function listModuleMails(config: OphConnectionConfig, accountId: string, databaseName: string, moduleGuid: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_module_mails', { config, accountId, databaseName, moduleGuid })
}

async function listModuleStatuses(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_module_statuses', { config, accountId, databaseName })
}

async function listModuleStatusStates(config: OphConnectionConfig, databaseName: string, moduleStatusGuid: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_module_status_states', { config, databaseName, moduleStatusGuid })
}

async function listModuleThemePages(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_module_theme_pages', { config, accountId, databaseName })
}

async function listModuleGroups(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_module_groups', { config, accountId, databaseName })
}

async function listAllModuleGroups(config: OphConnectionConfig, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_all_module_groups', { config, databaseName })
}

async function listModuleGroupInfo(config: OphConnectionConfig, databaseName: string, moduleGroupGuid: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_module_group_info', { config, databaseName, moduleGroupGuid })
}

async function listThemes(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_themes', { config, accountId, databaseName })
}

async function listThemePages(config: OphConnectionConfig, _accountId: string, databaseName: string, themeGuid: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_theme_pages', { config, databaseName, themeGuid })
}

async function listMenus(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_menus', { config, accountId, databaseName })
}

async function listMenuSubmenus(config: OphConnectionConfig, _accountId: string, databaseName: string, menuGuid: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_menu_submenus', { config, databaseName, menuGuid })
}


async function listParameters(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_parameters', { config, accountId, databaseName })
}

async function listParameterValues(config: OphConnectionConfig, _accountId: string, databaseName: string, parameterGuid: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_parameter_values', { config, databaseName, parameterGuid })
}
async function listWidgets(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_widgets', { config, accountId, databaseName })
}

async function listMailProfiles(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_mail_profiles', { config, accountId, databaseName })
}

async function listTranslatorWords(config: OphConnectionConfig, accountId: string, databaseName: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_translator_words', { config, accountId, databaseName })
}

async function saveMetadataRow(
  config: OphConnectionConfig,
  databaseName: string,
  sourceTable: string,
  originalRow: MetadataRow,
  draftRow: MetadataRow,
  moduleGuid?: string,
  columnGuid?: string,
  themeGuid?: string,
  userGuid?: string,
  userGroupGuid?: string,
  accountId?: string,
  menuGuid?: string,
  parameterGuid?: string,
  moduleStatusGuid?: string,
  moduleGroupGuid?: string,
): Promise<void> {
  await invoke<void>('save_metadata_row', {
    config,
    databaseName,
    sourceTable,
    originalRow,
    draftRow,
    moduleGuid,
    columnGuid,
    themeGuid,
    userGuid,
    userGroupGuid,
    accountId,
    menuGuid,
    parameterGuid,
    moduleStatusGuid,
    moduleGroupGuid,
  })
  await notifyMetadataChange({ config, databaseName, sourceTable })
}

async function deleteMetadataRow(
  config: OphConnectionConfig,
  databaseName: string,
  sourceTable: string,
  originalRow: MetadataRow,
): Promise<void> {
  await invoke<void>('delete_metadata_row', { config, databaseName, sourceTable, originalRow })
  await notifyMetadataChange({ config, databaseName, sourceTable })
}

async function listCopyTargets(
  config: OphConnectionConfig,
  databaseName: string,
  sourceTable: string,
  accountId: string,
): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_copy_targets', { config, databaseName, sourceTable, accountId })
}

async function listCopyAccounts(config: OphConnectionConfig): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('list_copy_accounts', { config })
}

async function copyMetadataRows(
  config: OphConnectionConfig,
  databaseName: string,
  sourceTable: string,
  selectedRows: MetadataRow[],
  targetGuid: string,
  targetDatabaseName: string,
  targetAccountId: string,
  sourceAccountId: string,
): Promise<number> {
  const count = await invoke<number>('copy_metadata_rows', {
    config,
    databaseName,
    sourceTable,
    selectedRows,
    targetGuid,
    targetDatabaseName,
    targetAccountId,
    sourceAccountId,
  })
  await notifyMetadataChange({ config, databaseName: targetDatabaseName, sourceTable })
  return count
}

async function runQuery(config: OphConnectionConfig, databaseName: string, sql: string): Promise<MetadataRow[]> {
  return invoke<MetadataRow[]>('run_query', { config, databaseName, sql })
}

function createSampleConnectionConfig(): OphConnectionConfig {
  return {
    servers: [servers[0]],
    selectedServerId: servers[0].id,
  }
}

export const ophAdminService = {
  loadConnectionConfig,
  saveConnectionConfig,
  createSampleConnectionConfig,
  clearConnectionConfig,
  testConnection,
  listOphDatabases,
  addAccount,
  deleteAccount,
  listAccountInfo,
  listAccountDatabases,
  listDatabaseBackups,
  deleteDatabaseBackup,
  restoreDatabaseBackup,
  listSubAccounts,
  listSubAccountUsers,
  listUsers,
  listAllUsers,
  resetUserPassword,
  listUserGroups,
  listUserInfo,
  listUserGroupModules,
  listModuleTree,
  listModuleColumnTree,
  listModuleInfo,
  listModuleColumns,
  listMssqlColumnTypes,
  listModuleColumnInfo,
  listChildModules,
  listModuleApprovals,
  listModuleNumbering,
  listModuleMails,
  listModulesBySettingMode,
  listRootModulesBySettingMode,
  listModuleStatuses,
  listModuleStatusStates,
  listModuleThemePages,
  listModuleGroups,
  listAllModuleGroups,
  listModuleGroupInfo,
  listThemes,
  listThemePages,
  listMenus,
  listMenuSubmenus,
  listTranslatorWords,
  listParameters,
  listParameterValues,
  listWidgets,
  listMailProfiles,
  saveMetadataRow,
  deleteMetadataRow,
  listCopyTargets,
  listCopyAccounts,
  copyMetadataRows,
  runQuery,
  buildTree,
  buildFallbackTree,
  listServers: () => servers,
  listDatabases: () => databases,
  listModules: () => modules,
  listValidations: () => validations,
  getModule: (moduleGuid: string) => modules.find((module) => module.moduleGuid === moduleGuid),
}
