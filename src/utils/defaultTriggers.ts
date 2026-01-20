export enum TriggerKeys {
  NoInstituteFound = 'noInstituteFound',
  AccountNotFound = 'accountNotFound',
  PasswordNotMatch = 'passwordNotMatch',
  SSOAuthFailed = 'ssoAuthFailed',
  GenericError = 'genericError',
  ContentNotFound = 'contentNotFound',
  ContentNotLoading = 'contentNotLoading',
  ContentAccessDenied = 'contentAccessDenied',
  PublisherNotLoading = 'eResourceNotLoading',
  PublisherSubcriptionExpired = 'eResourceNotAccess',
  AccountAlreadyExists = 'accountAlreadyExists',
}

export type TriggerConfig = {
  triggers: {
    [key in TriggerKeys]: {
      count: number;
      showTooltip: boolean;
    };
  };
};

export const defaultTriggers: TriggerConfig = {
  triggers: {
    [TriggerKeys.NoInstituteFound]: {
      count: 3,
      showTooltip: true,
    },
    [TriggerKeys.AccountNotFound]: {
      count: 1,
      showTooltip: true,
    },
    [TriggerKeys.PasswordNotMatch]: {
      count: 2,
      showTooltip: true,
    },
    [TriggerKeys.SSOAuthFailed]: {
      count: 1,
      showTooltip: true,
    },
    [TriggerKeys.GenericError]: {
      count: 1,
      showTooltip: true,
    },
    [TriggerKeys.ContentNotFound]: {
      count: 2,
      showTooltip: true,
    },
    [TriggerKeys.ContentNotLoading]: {
      count: 2,
      showTooltip: true,
    },
    [TriggerKeys.ContentAccessDenied]: {
      count: 2,
      showTooltip: true,
    },
    [TriggerKeys.PublisherNotLoading]: {
      count: 2,
      showTooltip: true,
    },
    [TriggerKeys.PublisherSubcriptionExpired]: {
      count: 2,
      showTooltip: true,
    },
    [TriggerKeys.AccountAlreadyExists]: {
      count: 1,
      showTooltip: true,
    },
  },
};
