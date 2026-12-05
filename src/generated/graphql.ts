import type { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  DateTime: { input: Date; output: Date; }
};

export type Activity = {
  __typename?: 'Activity';
  action: ActivityAction;
  createdAt: Scalars['DateTime']['output'];
  entityType: ActivityEntity;
  id: Scalars['ID']['output'];
  summary: Scalars['String']['output'];
};

export const ActivityAction = {
  Created: 'created',
  Deleted: 'deleted',
  Updated: 'updated'
} as const;

export type ActivityAction = typeof ActivityAction[keyof typeof ActivityAction];
export const ActivityEntity = {
  Connection: 'connection',
  Knowledge: 'knowledge',
  Profile: 'profile',
  Resource: 'resource'
} as const;

export type ActivityEntity = typeof ActivityEntity[keyof typeof ActivityEntity];
export type ActivityPage = {
  __typename?: 'ActivityPage';
  hasMore: Scalars['Boolean']['output'];
  items: Array<Activity>;
  nextCursor?: Maybe<Scalars['String']['output']>;
};

export type AuthPayload = {
  __typename?: 'AuthPayload';
  user: User;
};

export type AvatarUploadUrlPayload = {
  __typename?: 'AvatarUploadUrlPayload';
  contentType: Scalars['String']['output'];
  expiresIn: Scalars['Int']['output'];
  objectKey: Scalars['String']['output'];
  uploadUrl: Scalars['String']['output'];
};

export type Connection = {
  __typename?: 'Connection';
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  relation: Relation;
  source: Knowledge;
  target: Knowledge;
  updatedAt: Scalars['DateTime']['output'];
  userId: Scalars['ID']['output'];
};

export type CreateAvatarUploadUrlInput = {
  contentType: Scalars['String']['input'];
  size: Scalars['Int']['input'];
};

export type CreateConnectionInput = {
  relation: Relation;
  sourceId: Scalars['ID']['input'];
  targetId: Scalars['ID']['input'];
};

export type CreateKnowledgeInput = {
  description: Scalars['String']['input'];
  tags: Array<Scalars['String']['input']>;
  title: Scalars['String']['input'];
  type: KnowledgeType;
};

export type CreateOtpPayload = {
  __typename?: 'CreateOtpPayload';
  challengeId: Scalars['ID']['output'];
  expiresIn: Scalars['Int']['output'];
};

export type CreateResourceInput = {
  description: Scalars['String']['input'];
  knowledgeId: Scalars['ID']['input'];
  title: Scalars['String']['input'];
  type: ResourceType;
  url: Scalars['String']['input'];
};

export type DashboardSummary = {
  __typename?: 'DashboardSummary';
  connectionCount: Scalars['Int']['output'];
  knowledgeCount: Scalars['Int']['output'];
  resourceCount: Scalars['Int']['output'];
  uniqueTagCount: Scalars['Int']['output'];
};

export type Knowledge = {
  __typename?: 'Knowledge';
  createdAt: Scalars['DateTime']['output'];
  description: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  tags: Array<Scalars['String']['output']>;
  title: Scalars['String']['output'];
  type: KnowledgeType;
  updatedAt: Scalars['DateTime']['output'];
  user: User;
};

export const KnowledgeType = {
  Algorithm: 'algorithm',
  Concept: 'concept',
  Database: 'database',
  Technology: 'technology'
} as const;

export type KnowledgeType = typeof KnowledgeType[keyof typeof KnowledgeType];
export type Mutation = {
  __typename?: 'Mutation';
  changePassword: Scalars['Boolean']['output'];
  confirmAvatarUpload: User;
  createAvatarUploadUrl: AvatarUploadUrlPayload;
  createConnection: Connection;
  createKnowledge: Knowledge;
  createResource: Resource;
  createSignupOtp: CreateOtpPayload;
  deleteConnection: Scalars['Boolean']['output'];
  deleteKnowledge: Scalars['Boolean']['output'];
  deleteResource: Scalars['Boolean']['output'];
  login: AuthPayload;
  logout: Scalars['Boolean']['output'];
  signup: AuthPayload;
  updateConnection: Connection;
  updateKnowledge: Knowledge;
  updateProfile: User;
  updateResource: Resource;
  updateUserSettings: UserSettings;
  verifySignupOtp: VerifyOtpPayload;
};


export type MutationChangePasswordArgs = {
  currentPassword: Scalars['String']['input'];
  newPassword: Scalars['String']['input'];
};


export type MutationConfirmAvatarUploadArgs = {
  objectKey: Scalars['String']['input'];
};


export type MutationCreateAvatarUploadUrlArgs = {
  input: CreateAvatarUploadUrlInput;
};


export type MutationCreateConnectionArgs = {
  input: CreateConnectionInput;
};


export type MutationCreateKnowledgeArgs = {
  input: CreateKnowledgeInput;
};


export type MutationCreateResourceArgs = {
  input: CreateResourceInput;
};


export type MutationCreateSignupOtpArgs = {
  email: Scalars['String']['input'];
};


export type MutationDeleteConnectionArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteKnowledgeArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteResourceArgs = {
  id: Scalars['ID']['input'];
};


export type MutationLoginArgs = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
};


export type MutationSignupArgs = {
  input: SignupInput;
  verificationToken: Scalars['String']['input'];
};


export type MutationUpdateConnectionArgs = {
  id: Scalars['ID']['input'];
  input?: InputMaybe<UpdateConnectionInput>;
};


export type MutationUpdateKnowledgeArgs = {
  id: Scalars['ID']['input'];
  input: UpdateKnowledgeInput;
};


export type MutationUpdateProfileArgs = {
  input: UpdateProfileInput;
};


export type MutationUpdateResourceArgs = {
  id: Scalars['ID']['input'];
  input: UpdateResourceInput;
};


export type MutationUpdateUserSettingsArgs = {
  input: UpdateUserSettingsInput;
};


export type MutationVerifySignupOtpArgs = {
  challengeId: Scalars['ID']['input'];
  email: Scalars['String']['input'];
  otp: Scalars['String']['input'];
};

export type Query = {
  __typename?: 'Query';
  connections: Array<Connection>;
  connectionsByKnowledge: Array<Connection>;
  dashboardSummary: DashboardSummary;
  globalSearch: SearchPage;
  knowledge: Array<Knowledge>;
  knowledgeById?: Maybe<Knowledge>;
  me?: Maybe<User>;
  recentActivity: ActivityPage;
  resources: Array<Resource>;
  resourcesByKnowledge: Array<Resource>;
  userSettings: UserSettings;
};


export type QueryConnectionsByKnowledgeArgs = {
  id: Scalars['ID']['input'];
};


export type QueryGlobalSearchArgs = {
  cursor?: InputMaybe<Scalars['String']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  query: Scalars['String']['input'];
};


export type QueryKnowledgeByIdArgs = {
  id: Scalars['ID']['input'];
};


export type QueryRecentActivityArgs = {
  cursor?: InputMaybe<Scalars['String']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryResourcesByKnowledgeArgs = {
  id: Scalars['ID']['input'];
};

export const Relation = {
  BuiltWith: 'built_with',
  DependsOn: 'depends_on',
  Extends: 'extends',
  PartOf: 'part_of',
  RelatedTo: 'related_to',
  Uses: 'uses'
} as const;

export type Relation = typeof Relation[keyof typeof Relation];
export type Resource = {
  __typename?: 'Resource';
  createdAt: Scalars['DateTime']['output'];
  description: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  knowledge: Knowledge;
  knowledgeId: Scalars['ID']['output'];
  title: Scalars['String']['output'];
  type: ResourceType;
  updatedAt: Scalars['DateTime']['output'];
  url: Scalars['String']['output'];
  user: User;
  userId: Scalars['ID']['output'];
};

export const ResourceType = {
  Article: 'article',
  Course: 'course',
  Documentation: 'documentation',
  Github: 'github',
  Other: 'other',
  Video: 'video'
} as const;

export type ResourceType = typeof ResourceType[keyof typeof ResourceType];
export const SearchCategory = {
  Connection: 'connection',
  Knowledge: 'knowledge',
  Resource: 'resource'
} as const;

export type SearchCategory = typeof SearchCategory[keyof typeof SearchCategory];
export type SearchPage = {
  __typename?: 'SearchPage';
  hasMore: Scalars['Boolean']['output'];
  items: Array<SearchResult>;
  nextCursor?: Maybe<Scalars['String']['output']>;
};

export type SearchResult = {
  __typename?: 'SearchResult';
  category: SearchCategory;
  href: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  subtitle: Scalars['String']['output'];
  title: Scalars['String']['output'];
};

export type SignupInput = {
  email: Scalars['String']['input'];
  name: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

export type UpdateConnectionInput = {
  relation?: InputMaybe<Relation>;
};

export type UpdateKnowledgeInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  tags?: InputMaybe<Array<Scalars['String']['input']>>;
  title?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<KnowledgeType>;
};

export type UpdateProfileInput = {
  bio?: InputMaybe<Scalars['String']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  jobTitle?: InputMaybe<Scalars['String']['input']>;
  location?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  skills?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type UpdateResourceInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  title?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<ResourceType>;
  url?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateUserSettingsInput = {
  accentColor?: InputMaybe<Scalars['String']['input']>;
  dateFormat?: InputMaybe<Scalars['String']['input']>;
  emailNotifications?: InputMaybe<Scalars['Boolean']['input']>;
  inAppNotifications?: InputMaybe<Scalars['Boolean']['input']>;
  language?: InputMaybe<Scalars['String']['input']>;
  theme?: InputMaybe<Scalars['String']['input']>;
  timeZone?: InputMaybe<Scalars['String']['input']>;
};

export type User = {
  __typename?: 'User';
  avatarUrl?: Maybe<Scalars['String']['output']>;
  bio?: Maybe<Scalars['String']['output']>;
  email: Scalars['String']['output'];
  hasPassword?: Maybe<Scalars['Boolean']['output']>;
  id: Scalars['ID']['output'];
  jobTitle?: Maybe<Scalars['String']['output']>;
  location?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  skills: Array<Scalars['String']['output']>;
};

export type UserSettings = {
  __typename?: 'UserSettings';
  accentColor: Scalars['String']['output'];
  dateFormat: Scalars['String']['output'];
  emailNotifications: Scalars['Boolean']['output'];
  inAppNotifications: Scalars['Boolean']['output'];
  language: Scalars['String']['output'];
  theme: Scalars['String']['output'];
  timeZone: Scalars['String']['output'];
};

export type VerifyOtpPayload = {
  __typename?: 'VerifyOtpPayload';
  verificationToken: Scalars['String']['output'];
};

export type WithIndex<TObject> = TObject & Record<string, any>;
export type ResolversObject<TObject> = WithIndex<TObject>;

export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = Record<PropertyKey, never>, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;





/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = ResolversObject<{
  Activity: ResolverTypeWrapper<Activity>;
  ActivityAction: ActivityAction;
  ActivityEntity: ActivityEntity;
  ActivityPage: ResolverTypeWrapper<ActivityPage>;
  AuthPayload: ResolverTypeWrapper<AuthPayload>;
  AvatarUploadUrlPayload: ResolverTypeWrapper<AvatarUploadUrlPayload>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  Connection: ResolverTypeWrapper<Connection>;
  CreateAvatarUploadUrlInput: CreateAvatarUploadUrlInput;
  CreateConnectionInput: CreateConnectionInput;
  CreateKnowledgeInput: CreateKnowledgeInput;
  CreateOtpPayload: ResolverTypeWrapper<CreateOtpPayload>;
  CreateResourceInput: CreateResourceInput;
  DashboardSummary: ResolverTypeWrapper<DashboardSummary>;
  DateTime: ResolverTypeWrapper<Scalars['DateTime']['output']>;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  Knowledge: ResolverTypeWrapper<Knowledge>;
  KnowledgeType: KnowledgeType;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Relation: Relation;
  Resource: ResolverTypeWrapper<Resource>;
  ResourceType: ResourceType;
  SearchCategory: SearchCategory;
  SearchPage: ResolverTypeWrapper<SearchPage>;
  SearchResult: ResolverTypeWrapper<SearchResult>;
  SignupInput: SignupInput;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  UpdateConnectionInput: UpdateConnectionInput;
  UpdateKnowledgeInput: UpdateKnowledgeInput;
  UpdateProfileInput: UpdateProfileInput;
  UpdateResourceInput: UpdateResourceInput;
  UpdateUserSettingsInput: UpdateUserSettingsInput;
  User: ResolverTypeWrapper<User>;
  UserSettings: ResolverTypeWrapper<UserSettings>;
  VerifyOtpPayload: ResolverTypeWrapper<VerifyOtpPayload>;
}>;

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = ResolversObject<{
  Activity: Activity;
  ActivityPage: ActivityPage;
  AuthPayload: AuthPayload;
  AvatarUploadUrlPayload: AvatarUploadUrlPayload;
  Boolean: Scalars['Boolean']['output'];
  Connection: Connection;
  CreateAvatarUploadUrlInput: CreateAvatarUploadUrlInput;
  CreateConnectionInput: CreateConnectionInput;
  CreateKnowledgeInput: CreateKnowledgeInput;
  CreateOtpPayload: CreateOtpPayload;
  CreateResourceInput: CreateResourceInput;
  DashboardSummary: DashboardSummary;
  DateTime: Scalars['DateTime']['output'];
  ID: Scalars['ID']['output'];
  Int: Scalars['Int']['output'];
  Knowledge: Knowledge;
  Mutation: Record<PropertyKey, never>;
  Query: Record<PropertyKey, never>;
  Resource: Resource;
  SearchPage: SearchPage;
  SearchResult: SearchResult;
  SignupInput: SignupInput;
  String: Scalars['String']['output'];
  UpdateConnectionInput: UpdateConnectionInput;
  UpdateKnowledgeInput: UpdateKnowledgeInput;
  UpdateProfileInput: UpdateProfileInput;
  UpdateResourceInput: UpdateResourceInput;
  UpdateUserSettingsInput: UpdateUserSettingsInput;
  User: User;
  UserSettings: UserSettings;
  VerifyOtpPayload: VerifyOtpPayload;
}>;

export type ActivityResolvers<ContextType = any, ParentType extends ResolversParentTypes['Activity'] = ResolversParentTypes['Activity']> = ResolversObject<{
  action?: Resolver<ResolversTypes['ActivityAction'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  entityType?: Resolver<ResolversTypes['ActivityEntity'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  summary?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type ActivityPageResolvers<ContextType = any, ParentType extends ResolversParentTypes['ActivityPage'] = ResolversParentTypes['ActivityPage']> = ResolversObject<{
  hasMore?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  items?: Resolver<Array<ResolversTypes['Activity']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type AuthPayloadResolvers<ContextType = any, ParentType extends ResolversParentTypes['AuthPayload'] = ResolversParentTypes['AuthPayload']> = ResolversObject<{
  user?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
}>;

export type AvatarUploadUrlPayloadResolvers<ContextType = any, ParentType extends ResolversParentTypes['AvatarUploadUrlPayload'] = ResolversParentTypes['AvatarUploadUrlPayload']> = ResolversObject<{
  contentType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  expiresIn?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  objectKey?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  uploadUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type ConnectionResolvers<ContextType = any, ParentType extends ResolversParentTypes['Connection'] = ResolversParentTypes['Connection']> = ResolversObject<{
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  relation?: Resolver<ResolversTypes['Relation'], ParentType, ContextType>;
  source?: Resolver<ResolversTypes['Knowledge'], ParentType, ContextType>;
  target?: Resolver<ResolversTypes['Knowledge'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
}>;

export type CreateOtpPayloadResolvers<ContextType = any, ParentType extends ResolversParentTypes['CreateOtpPayload'] = ResolversParentTypes['CreateOtpPayload']> = ResolversObject<{
  challengeId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  expiresIn?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
}>;

export type DashboardSummaryResolvers<ContextType = any, ParentType extends ResolversParentTypes['DashboardSummary'] = ResolversParentTypes['DashboardSummary']> = ResolversObject<{
  connectionCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  knowledgeCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  resourceCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  uniqueTagCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
}>;

export interface DateTimeScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['DateTime'], any> {
  name: 'DateTime';
}

export type KnowledgeResolvers<ContextType = any, ParentType extends ResolversParentTypes['Knowledge'] = ResolversParentTypes['Knowledge']> = ResolversObject<{
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  description?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  tags?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['KnowledgeType'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  user?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
}>;

export type MutationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = ResolversObject<{
  changePassword?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationChangePasswordArgs, 'currentPassword' | 'newPassword'>>;
  confirmAvatarUpload?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationConfirmAvatarUploadArgs, 'objectKey'>>;
  createAvatarUploadUrl?: Resolver<ResolversTypes['AvatarUploadUrlPayload'], ParentType, ContextType, RequireFields<MutationCreateAvatarUploadUrlArgs, 'input'>>;
  createConnection?: Resolver<ResolversTypes['Connection'], ParentType, ContextType, RequireFields<MutationCreateConnectionArgs, 'input'>>;
  createKnowledge?: Resolver<ResolversTypes['Knowledge'], ParentType, ContextType, RequireFields<MutationCreateKnowledgeArgs, 'input'>>;
  createResource?: Resolver<ResolversTypes['Resource'], ParentType, ContextType, RequireFields<MutationCreateResourceArgs, 'input'>>;
  createSignupOtp?: Resolver<ResolversTypes['CreateOtpPayload'], ParentType, ContextType, RequireFields<MutationCreateSignupOtpArgs, 'email'>>;
  deleteConnection?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteConnectionArgs, 'id'>>;
  deleteKnowledge?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteKnowledgeArgs, 'id'>>;
  deleteResource?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteResourceArgs, 'id'>>;
  login?: Resolver<ResolversTypes['AuthPayload'], ParentType, ContextType, RequireFields<MutationLoginArgs, 'email' | 'password'>>;
  logout?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  signup?: Resolver<ResolversTypes['AuthPayload'], ParentType, ContextType, RequireFields<MutationSignupArgs, 'input' | 'verificationToken'>>;
  updateConnection?: Resolver<ResolversTypes['Connection'], ParentType, ContextType, RequireFields<MutationUpdateConnectionArgs, 'id'>>;
  updateKnowledge?: Resolver<ResolversTypes['Knowledge'], ParentType, ContextType, RequireFields<MutationUpdateKnowledgeArgs, 'id' | 'input'>>;
  updateProfile?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationUpdateProfileArgs, 'input'>>;
  updateResource?: Resolver<ResolversTypes['Resource'], ParentType, ContextType, RequireFields<MutationUpdateResourceArgs, 'id' | 'input'>>;
  updateUserSettings?: Resolver<ResolversTypes['UserSettings'], ParentType, ContextType, RequireFields<MutationUpdateUserSettingsArgs, 'input'>>;
  verifySignupOtp?: Resolver<ResolversTypes['VerifyOtpPayload'], ParentType, ContextType, RequireFields<MutationVerifySignupOtpArgs, 'challengeId' | 'email' | 'otp'>>;
}>;

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = ResolversObject<{
  connections?: Resolver<Array<ResolversTypes['Connection']>, ParentType, ContextType>;
  connectionsByKnowledge?: Resolver<Array<ResolversTypes['Connection']>, ParentType, ContextType, RequireFields<QueryConnectionsByKnowledgeArgs, 'id'>>;
  dashboardSummary?: Resolver<ResolversTypes['DashboardSummary'], ParentType, ContextType>;
  globalSearch?: Resolver<ResolversTypes['SearchPage'], ParentType, ContextType, RequireFields<QueryGlobalSearchArgs, 'limit' | 'query'>>;
  knowledge?: Resolver<Array<ResolversTypes['Knowledge']>, ParentType, ContextType>;
  knowledgeById?: Resolver<Maybe<ResolversTypes['Knowledge']>, ParentType, ContextType, RequireFields<QueryKnowledgeByIdArgs, 'id'>>;
  me?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  recentActivity?: Resolver<ResolversTypes['ActivityPage'], ParentType, ContextType, RequireFields<QueryRecentActivityArgs, 'limit'>>;
  resources?: Resolver<Array<ResolversTypes['Resource']>, ParentType, ContextType>;
  resourcesByKnowledge?: Resolver<Array<ResolversTypes['Resource']>, ParentType, ContextType, RequireFields<QueryResourcesByKnowledgeArgs, 'id'>>;
  userSettings?: Resolver<ResolversTypes['UserSettings'], ParentType, ContextType>;
}>;

export type ResourceResolvers<ContextType = any, ParentType extends ResolversParentTypes['Resource'] = ResolversParentTypes['Resource']> = ResolversObject<{
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  description?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  knowledge?: Resolver<ResolversTypes['Knowledge'], ParentType, ContextType>;
  knowledgeId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['ResourceType'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  user?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
}>;

export type SearchPageResolvers<ContextType = any, ParentType extends ResolversParentTypes['SearchPage'] = ResolversParentTypes['SearchPage']> = ResolversObject<{
  hasMore?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  items?: Resolver<Array<ResolversTypes['SearchResult']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SearchResultResolvers<ContextType = any, ParentType extends ResolversParentTypes['SearchResult'] = ResolversParentTypes['SearchResult']> = ResolversObject<{
  category?: Resolver<ResolversTypes['SearchCategory'], ParentType, ContextType>;
  href?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  subtitle?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type UserResolvers<ContextType = any, ParentType extends ResolversParentTypes['User'] = ResolversParentTypes['User']> = ResolversObject<{
  avatarUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  bio?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  email?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  hasPassword?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  jobTitle?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  location?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  skills?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type UserSettingsResolvers<ContextType = any, ParentType extends ResolversParentTypes['UserSettings'] = ResolversParentTypes['UserSettings']> = ResolversObject<{
  accentColor?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  dateFormat?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  emailNotifications?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  inAppNotifications?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  language?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  theme?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  timeZone?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type VerifyOtpPayloadResolvers<ContextType = any, ParentType extends ResolversParentTypes['VerifyOtpPayload'] = ResolversParentTypes['VerifyOtpPayload']> = ResolversObject<{
  verificationToken?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type Resolvers<ContextType = any> = ResolversObject<{
  Activity?: ActivityResolvers<ContextType>;
  ActivityPage?: ActivityPageResolvers<ContextType>;
  AuthPayload?: AuthPayloadResolvers<ContextType>;
  AvatarUploadUrlPayload?: AvatarUploadUrlPayloadResolvers<ContextType>;
  Connection?: ConnectionResolvers<ContextType>;
  CreateOtpPayload?: CreateOtpPayloadResolvers<ContextType>;
  DashboardSummary?: DashboardSummaryResolvers<ContextType>;
  DateTime?: GraphQLScalarType;
  Knowledge?: KnowledgeResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  Resource?: ResourceResolvers<ContextType>;
  SearchPage?: SearchPageResolvers<ContextType>;
  SearchResult?: SearchResultResolvers<ContextType>;
  User?: UserResolvers<ContextType>;
  UserSettings?: UserSettingsResolvers<ContextType>;
  VerifyOtpPayload?: VerifyOtpPayloadResolvers<ContextType>;
}>;

