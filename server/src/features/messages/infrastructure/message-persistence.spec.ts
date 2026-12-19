import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseEnv } from 'node:util';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import type { Server } from 'node:http';
import { DataSource } from 'typeorm';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { AddMessages1797200000001 } from '@/database/migrations/1797200000001-AddMessages';
import { MessageBoundaries1797200000002 } from '@/database/migrations/1797200000002-MessageBoundaries';
import { ApiResponseInterceptor } from '@/common/interceptors/api-response.interceptor';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
let UserOrmEntity: typeof import('@/features/users/infrastructure/user.orm-entity').UserOrmEntity;
import type { UserTypeormRepository as UserTypeormRepositoryType } from '@/features/users/infrastructure/user.typeorm.repo';
let UserTypeormRepository: typeof import('@/features/users/infrastructure/user.typeorm.repo').UserTypeormRepository;
let MessageConversationOrmEntity: typeof import('./message-conversation.orm-entity').MessageConversationOrmEntity;
import type { MessageTypeormRepository as MessageTypeormRepositoryType } from './message.typeorm.repository';
let MessageTypeormRepository: typeof import('./message.typeorm.repository').MessageTypeormRepository;
import type { MessageReadTypeormRepository as MessageReadTypeormRepositoryType } from './message-read.typeorm.repository';
let MessageReadTypeormRepository: typeof import('./message-read.typeorm.repository').MessageReadTypeormRepository;
import { MessagesController } from '../messages.controller';
import { MessagesService } from '../messages.service';
import { UserType } from '@/features/users/domain/user-type.enum';

const requireBuild = createRequire(resolve('package.json'));

const databaseDescribe =
  process.env.MESSAGING_DATABASE_TESTS === '1' ? describe : describe.skip;

databaseDescribe(
  'Messaging PostgreSQL integration (isolated local schema)',
  () => {
    jest.setTimeout(30000);
    let db: DataSource;
    let writer: MessageTypeormRepositoryType;
    let reader: MessageReadTypeormRepositoryType;
    let users: UserTypeormRepositoryType;
    const schema = 'messaging_test_' + process.pid + '_' + Date.now();
    const candidate = randomUUID(),
      admin = randomUUID(),
      company = randomUUID();
    const staff = [randomUUID(), randomUUID(), randomUUID()];
    const legacy = randomUUID(),
      legacyMessages = [randomUUID(), randomUUID()].sort();

    async function addUser(
      id = randomUUID(),
      firstName = 'Candidate',
      lastName = 'Person',
      type = 'CANDIDATE',
    ) {
      await db.query(
        'INSERT INTO users(id, "firstName", "lastName", "userType") VALUES ($1,$2,$3,$4)',
        [id, firstName, lastName, type],
      );
      return id;
    }
    async function newCompanyThread() {
      const id = await addUser();
      return writer.sendCompanyMessage(id, company, id, 'first');
    }

    beforeAll(async () => {
      ({ UserOrmEntity } = requireBuild(
        resolve('dist/features/users/infrastructure/user.orm-entity'),
      ) as typeof import('@/features/users/infrastructure/user.orm-entity'));
      ({ UserTypeormRepository } = requireBuild(
        resolve('dist/features/users/infrastructure/user.typeorm.repo'),
      ) as typeof import('@/features/users/infrastructure/user.typeorm.repo'));
      ({ MessageConversationOrmEntity } = requireBuild(
        resolve(
          'dist/features/messages/infrastructure/message-conversation.orm-entity',
        ),
      ) as typeof import('./message-conversation.orm-entity'));
      ({ MessageTypeormRepository } = requireBuild(
        resolve(
          'dist/features/messages/infrastructure/message.typeorm.repository',
        ),
      ) as typeof import('./message.typeorm.repository'));
      ({ MessageReadTypeormRepository } = requireBuild(
        resolve(
          'dist/features/messages/infrastructure/message-read.typeorm.repository',
        ),
      ) as typeof import('./message-read.typeorm.repository'));
      const env = parseEnv(readFileSync(resolve('.env.development'), 'utf8'));
      const host = env.DATABASE_HOST ?? 'localhost';
      if (!['localhost', '127.0.0.1', '::1'].includes(host))
        throw new Error(
          'Messaging integration tests require a local database.',
        );
      if (!/^messaging_test_[0-9_]+$/.test(schema))
        throw new Error('Invalid isolated schema.');
      db = new DataSource({
        type: 'postgres',
        host,
        port: Number(env.DATABASE_PORT ?? 5432),
        username: env.DATABASE_USER,
        password: env.DATABASE_PASSWORD,
        database: env.DATABASE_NAME,
        schema,
        synchronize: false,
        migrationsRun: false,
        // Use the production build: isolated TS test transpilation erases imported enum decorator types.
        entities: [resolve('dist/features/**/*.orm-entity.js')],
        extra: {
          options: '-c search_path=' + schema + ',public',
          connectionTimeoutMillis: 3000,
          max: 12,
        },
      });
      await db.initialize();
      await db.query('CREATE SCHEMA "' + schema + '"');
      await db.query(`
      CREATE TABLE users(id uuid PRIMARY KEY, "firstName" text NOT NULL, "lastName" text NOT NULL,
        "avatarURL" text, "userType" text NOT NULL, "isBanned" boolean NOT NULL DEFAULT false,
        "hashedRefreshToken" text, "updatedAt" timestamptz NOT NULL DEFAULT now());
      CREATE TABLE companies(id uuid PRIMARY KEY, name text NOT NULL, "logoUrl" text);
      CREATE TABLE company_members(id uuid PRIMARY KEY DEFAULT uuidv7(), "userId" uuid UNIQUE NOT NULL REFERENCES users(id),
        "companyId" uuid NOT NULL REFERENCES companies(id), status text NOT NULL, role text NOT NULL,
        "joinedAt" timestamptz NOT NULL DEFAULT '2020-01-01T00:00:00Z');
    `);
      const runner = db.createQueryRunner();
      await runner.connect();
      const scopedRunner = new Proxy(runner, {
        get(target, property): unknown {
          if (property === 'query')
            return (sql: string, params?: unknown[]) =>
              target.query(
                sql.replaceAll('"public".', '"' + schema + '".'),
                params,
              );
          const value: unknown = Reflect.get(target, property);
          return typeof value === 'function' ? value.bind(target) : value;
        },
      });
      await new AddMessages1797200000001().up(scopedRunner);
      await addUser(candidate, 'Ada', 'Lovelace');
      await addUser(admin, 'Platform', 'Admin', 'PLATFORM_ADMIN');
      await db.query('INSERT INTO companies(id,name) VALUES ($1,$2)', [
        company,
        'Precision %_!\\ Works',
      ]);
      for (const [index, id] of staff.entries()) {
        await addUser(id, 'Employee', String(index), 'EMPLOYER');
        await db.query(
          'INSERT INTO company_members("userId","companyId",status,role) VALUES ($1,$2,$3,$4)',
          [id, company, 'ACTIVE', ['ADMIN', 'HIRING_MANAGER', 'STAFF'][index]],
        );
      }
      await db.query(
        'INSERT INTO message_conversations(id,kind,"companyId","candidateId","updatedAt") VALUES ($1,\'COMPANY\',$2,$3,\'2025-01-01\')',
        [legacy, company, candidate],
      );
      for (const id of legacyMessages)
        await db.query(
          'INSERT INTO messages(id,"conversationId","senderId",body,"createdAt") VALUES ($1,$2,$3,\'legacy\',\'2026-01-01 00:00:00.123456+00\')',
          [id, legacy, candidate],
        );
      await db.query(
        'INSERT INTO message_read_states("conversationId","userId","lastReadAt") VALUES ($1,$2,\'2026-01-01 00:00:01+00\')',
        [legacy, staff[0]],
      );
      await new MessageBoundaries1797200000002().up(runner);
      await runner.release();
      writer = new MessageTypeormRepository(db);
      reader = new MessageReadTypeormRepository(
        db.getRepository(MessageConversationOrmEntity),
      );
      users = new UserTypeormRepository(db.getRepository(UserOrmEntity));
    });

    afterAll(async () => {
      if (db?.isInitialized) await db.destroy();
      // Retain this isolated schema as a review artifact; never delete existing application data.
      writeFileSync(
        resolve('../.tmp/messaging-test-schema.txt'),
        schema + '\n',
      );
    });

    it('backfills the greatest legacy tuple without changing microseconds', async () => {
      const rows = await db.query<
        Array<{ lastReadMessageId: string; exact: string }>
      >(
        'SELECT "lastReadMessageId", to_char("lastReadAt",\'US\') AS exact FROM message_read_states WHERE "conversationId"=$1 AND "userId"=$2',
        [legacy, staff[0]],
      );
      expect(rows[0]).toEqual({
        lastReadMessageId: legacyMessages[1],
        exact: '123456',
      });
      const history = await reader.findMessages(
        legacy,
        { userId: candidate },
        { limit: 1 },
      );
      expect(history?.data[0].id).toBe(legacyMessages[1]);
      expect(history?.data[0].createdAt).toBe('2026-01-01T00:00:00.123456Z');
      expect(
        (
          await reader.findMessages(
            legacy,
            { userId: candidate },
            { limit: 1, cursor: history!.nextCursor! },
          )
        )?.data[0].id,
      ).toBe(legacyMessages[0]);
    });

    it('creates exactly one company conversation for concurrent first messages', async () => {
      const id = await addUser();
      const results = await Promise.all(
        Array.from({ length: 8 }, (_, i) =>
          writer.sendCompanyMessage(id, company, id, String(i)),
        ),
      );
      expect(new Set(results.map((result) => result.conversationId)).size).toBe(
        1,
      );
      const history = await reader.findMessages(
        results[0].conversationId,
        { userId: id },
        { limit: 100 },
      );
      expect(history?.data).toHaveLength(8);
      expect(
        new Set(history?.data.map((message) => message.createdAt)).size,
      ).toBe(8);
    });

    it('canonicalizes reversed and mixed-case direct UUID pairs', async () => {
      const id = await addUser();
      const results = await Promise.all([
        writer.sendDirectMessage(admin.toUpperCase(), id, 'one'),
        writer.sendDirectMessage(id.toUpperCase(), admin, 'two'),
      ]);
      expect(results[0].conversationId).toBe(results[1].conversationId);
    });

    it('rolls back a first-message failure and does not ignore unrelated constraints', async () => {
      const id = await addUser();
      await expect(
        writer.sendCompanyMessage(id, company, id, null as unknown as string),
      ).rejects.toMatchObject({ code: '23502' });
      expect(
        await reader.resolveConversation(
          { companyId: company, candidateId: id },
          { userId: id },
        ),
      ).toBeNull();
      await expect(
        writer.sendCompanyMessage(randomUUID(), company, id, 'invalid sender'),
      ).rejects.toMatchObject({ code: '23503' });
      expect(
        await reader.resolveConversation(
          { companyId: company, candidateId: id },
          { userId: id },
        ),
      ).toBeNull();
      await expect(
        db.query(
          'INSERT INTO message_conversations(kind,"participantLowId","participantHighId") VALUES (\'DIRECT\',$1,$1)',
          [id],
        ),
      ).rejects.toMatchObject({ code: '23514' });
    });

    it('preserves a one-microsecond difference through persistence and every read projection', async () => {
      const thread = await newCompanyThread();
      await db.query(
        'UPDATE message_conversations SET "updatedAt"=\'2099-01-01 00:00:00.123455+00\' WHERE id=$1',
        [thread.conversationId],
      );
      const a = await writer.sendInConversation(
        candidate,
        thread.conversationId,
        'a',
      );
      const b = await writer.sendInConversation(
        candidate,
        thread.conversationId,
        'b',
      );
      expect(a?.createdAt).toBe('2099-01-01T00:00:00.123456Z');
      expect(b?.createdAt).toBe('2099-01-01T00:00:00.123457Z');
      const context = { userId: staff[0], companyId: company };
      const detail = await reader.findConversation(
        thread.conversationId,
        context,
      );
      expect(detail?.latestMessage?.createdAt).toBe(b?.createdAt);
      expect(detail?.updatedAt).toBe(b?.createdAt);
      await writer.markRead(thread.conversationId, staff[0], a!.id);
      expect(
        (await reader.findConversation(thread.conversationId, context))
          ?.hasUnread,
      ).toBe(true);
      await writer.markRead(thread.conversationId, staff[0], b!.id);
      expect(
        (await reader.findConversation(thread.conversationId, context))
          ?.hasUnread,
      ).toBe(false);
    });

    it('orders a transaction that started earlier but writes later after the committed message', async () => {
      const thread = await newCompanyThread();
      const runner = db.createQueryRunner();
      await runner.connect();
      await runner.startTransaction();
      try {
        await runner.query('SELECT now()');
        const first = await writer.sendInConversation(
          candidate,
          thread.conversationId,
          'committed first',
        );
        const source = Object.create(db) as DataSource;
        source.transaction = (async (
          callback: (manager: typeof runner.manager) => Promise<unknown>,
        ) => callback(runner.manager)) as DataSource['transaction'];
        const delayed = new MessageTypeormRepository(source);
        const second = await delayed.sendInConversation(
          candidate,
          thread.conversationId,
          'older transaction',
        );
        await runner.commitTransaction();
        expect(second!.createdAt > first!.createdAt).toBe(true);
      } finally {
        if (runner.isTransactionActive) await runner.rollbackTransaction();
        await runner.release();
      }
    });

    it('keeps unseen arrivals unread and prevents concurrent older acknowledgements from regressing', async () => {
      const thread = await newCompanyThread();
      const seen = await writer.sendInConversation(
        candidate,
        thread.conversationId,
        'seen',
      );
      const unseen = await writer.sendInConversation(
        candidate,
        thread.conversationId,
        'unseen',
      );
      await writer.markRead(thread.conversationId, staff[0], seen!.id);
      const context = { userId: staff[0], companyId: company };
      expect(
        (await reader.findConversation(thread.conversationId, context))
          ?.hasUnread,
      ).toBe(true);
      await Promise.all([
        writer.markRead(thread.conversationId, staff[0], unseen!.id),
        writer.markRead(thread.conversationId, staff[0], seen!.id),
      ]);
      expect(
        (await reader.findConversation(thread.conversationId, context))
          ?.hasUnread,
      ).toBe(false);
      expect(
        (
          await reader.findConversation(thread.conversationId, {
            userId: staff[1],
            companyId: company,
          })
        )?.hasUnread,
      ).toBe(true);
    });

    it('validates boundary ownership and rolls back a reply with an invalid boundary', async () => {
      const a = await newCompanyThread(),
        b = await newCompanyThread();
      await expect(
        writer.markRead(a.conversationId, staff[0], b.message.id),
      ).rejects.toBeInstanceOf(BadRequestException);
      await expect(
        writer.sendInConversation(
          staff[0],
          a.conversationId,
          'must rollback',
          b.message.id,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(
        (
          await reader.findMessages(
            a.conversationId,
            { userId: staff[0], companyId: company },
            { limit: 100 },
          )
        )?.data,
      ).toHaveLength(1);
    });

    it('acknowledges only the displayed boundary when replying past an unseen arrival', async () => {
      const thread = await newCompanyThread();
      const seen = await writer.sendInConversation(
        candidate,
        thread.conversationId,
        'displayed',
      );
      const unseen = await writer.sendInConversation(
        candidate,
        thread.conversationId,
        'not yet displayed',
      );
      const context = { userId: staff[0], companyId: company };
      await writer.sendInConversation(
        staff[0],
        thread.conversationId,
        'reply',
        seen!.id,
      );
      expect(
        (await reader.findConversation(thread.conversationId, context))
          ?.hasUnread,
      ).toBe(true);
      await writer.markRead(thread.conversationId, staff[0], unseen!.id);
      expect(
        (await reader.findConversation(thread.conversationId, context))
          ?.hasUnread,
      ).toBe(false);
    });

    it('paginates older and newer messages without gaps while messages arrive', async () => {
      const thread = await newCompanyThread();
      const context = { userId: staff[0], companyId: company };
      for (let i = 0; i < 4; i++)
        await writer.sendInConversation(
          candidate,
          thread.conversationId,
          String(i),
        );
      const initial = (await reader.findMessages(
        thread.conversationId,
        context,
        { limit: 2 },
      ))!;
      const arrival = (await writer.sendInConversation(
        candidate,
        thread.conversationId,
        'arrival',
      ))!;
      const older = (await reader.findMessages(thread.conversationId, context, {
        limit: 10,
        cursor: initial.nextCursor!,
      }))!;
      expect(older.data).toHaveLength(3);
      expect(
        new Set([...older.data, ...initial.data].map((message) => message.id))
          .size,
      ).toBe(5);
      const newer = (await reader.findMessages(thread.conversationId, context, {
        limit: 2,
        cursor: initial.data.at(-1)!.id,
        direction: 'newer',
      }))!;
      expect(newer.data.map((message) => message.id)).toEqual([arrival.id]);
      await expect(
        reader.findMessages(thread.conversationId, context, {
          limit: 2,
          cursor: legacyMessages[0],
        }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('enforces active membership for every company role and preserves personal direct access after removal', async () => {
      for (const id of staff)
        expect(
          await reader.canAccessConversation(legacy, {
            userId: id,
            companyId: company,
          }),
        ).toBe(true);
      const personal = await writer.sendDirectMessage(
        admin,
        staff[2],
        'personal',
      );
      for (const status of ['PENDING', 'SUSPENDED', 'REMOVED']) {
        await db.query(
          'UPDATE company_members SET status=$1 WHERE "userId"=$2',
          [status, staff[2]],
        );
        expect(
          await reader.findConversation(legacy, {
            userId: staff[2],
            companyId: company,
          }),
        ).toBeNull();
        expect(
          await reader.findMessages(
            legacy,
            { userId: staff[2], companyId: company },
            { limit: 50 },
          ),
        ).toBeNull();
        expect(
          await reader.resolveConversation(
            { companyId: company, candidateId: candidate },
            { userId: staff[2], companyId: company },
          ),
        ).toBeNull();
        expect(
          await reader.canAccessConversation(personal.conversationId, {
            userId: staff[2],
          }),
        ).toBe(true);
      }
      await db.query(
        'UPDATE company_members SET status=\'ACTIVE\' WHERE "userId"=$1',
        [staff[2]],
      );
      expect(
        await reader.canAccessConversation(legacy, { userId: admin }),
      ).toBe(false);
      expect(
        await reader.canAccessConversation(legacy, { userId: randomUUID() }),
      ).toBe(false);
    });

    it('excludes own messages and messages before membership from unread status', async () => {
      const id = await addUser();
      const thread = await writer.sendCompanyMessage(id, company, id, 'own');
      expect(
        (await reader.findConversation(thread.conversationId, { userId: id }))
          ?.hasUnread,
      ).toBe(false);
      const newMember = await addUser(undefined, 'New', 'Member', 'EMPLOYER');
      await db.query(
        'INSERT INTO company_members("userId","companyId",status,role,"joinedAt") VALUES ($1,$2,\'ACTIVE\',\'STAFF\',clock_timestamp())',
        [newMember, company],
      );
      expect(
        (
          await reader.findConversation(thread.conversationId, {
            userId: newMember,
            companyId: company,
          })
        )?.hasUnread,
      ).toBe(false);
    });

    it('searches counterpart full names and treats wildcard characters literally', async () => {
      const direct = await writer.sendDirectMessage(admin, candidate, 'search');
      expect(
        (
          await reader.findConversations(
            { userId: admin },
            { page: 1, limit: 100, search: ' Ada   Lovelace ' },
          )
        ).data.map((row) => row.id),
      ).toContain(direct.conversationId);
      expect(
        (
          await reader.findConversations(
            { userId: admin },
            { page: 1, limit: 100, search: 'Platform Admin' },
          )
        ).data,
      ).toHaveLength(0);
      expect(
        (
          await reader.findConversations(
            { userId: candidate },
            { page: 1, limit: 100, search: '%_!\\' },
          )
        ).data.map((row) => row.id),
      ).toContain(legacy);
      expect(
        (
          await reader.findConversations(
            { userId: staff[0], companyId: company },
            { page: 1, limit: 100, search: 'Ada Lovelace' },
          )
        ).data.map((row) => row.id),
      ).toContain(legacy);
    });

    it('uses two list queries, one detail query, and keeps global unread consistent', async () => {
      const context = { userId: staff[0], companyId: company };
      const repository = db.getRepository(MessageConversationOrmEntity);
      const measured = new MessageReadTypeormRepository(repository);
      const spy = jest.spyOn(repository, 'query');
      const list = await measured.findConversations(context, {
        page: 1,
        limit: 100,
      });
      expect(spy).toHaveBeenCalledTimes(2);
      spy.mockClear();
      await measured.findConversation(legacy, context);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(await measured.hasUnread(context)).toBe(
        list.data.some((row) => row.hasUnread),
      );
      spy.mockRestore();
    });

    it('atomically revokes refresh state and rejects stale refresh writes after ban and unban', async () => {
      const id = await addUser();
      expect(await users.updateRefreshToken(id, 'old')).toBe(true);
      await users.updateBanStatus(id, true);
      expect(await users.updateRefreshToken(id, 'new', 'old')).toBe(false);
      expect(await users.updateRefreshToken(id, 'login')).toBe(false);
      await users.updateBanStatus(id, false);
      expect(await users.updateRefreshToken(id, 'stale', 'old')).toBe(false);
      expect(await users.updateRefreshToken(id, 'fresh-login')).toBe(true);
      expect(
        await users.updateRefreshToken(id, 'rotation', 'fresh-login'),
      ).toBe(true);
      expect(
        await users.updateRefreshToken(id, 'stale-rotation', 'fresh-login'),
      ).toBe(false);
    });

    it('serializes exact timestamps through the HTTP API and requires an explicit read boundary', async () => {
      const service = new MessagesService(writer, reader, {
        findMessagingUser: () => Promise.resolve(null),
        companyExists: () => Promise.resolve(true),
        hasActiveCompanyMember: () => Promise.resolve(true),
        canInitiateCompanyContact: () => Promise.resolve(false),
        getSender: () =>
          Promise.resolve({
            id: candidate,
            firstName: 'Ada',
            lastName: 'Lovelace',
            avatarURL: null,
            userType: UserType.CANDIDATE,
          }),
      });
      const module = await Test.createTestingModule({
        controllers: [MessagesController],
        providers: [{ provide: MessagesService, useValue: service }],
      })
        .overrideGuard(JwtAuthGuard)
        .useValue({
          canActivate(context: {
            switchToHttp(): { getRequest(): { user: unknown } };
          }) {
            context.switchToHttp().getRequest().user = {
              id: candidate,
              userType: UserType.CANDIDATE,
            };
            return true;
          },
        })
        .compile();
      const app = module.createNestApplication<INestApplication<Server>>();
      app.setGlobalPrefix('api/v1');
      app.useGlobalPipes(
        new ValidationPipe({
          transform: true,
          whitelist: true,
          forbidNonWhitelisted: true,
        }),
      );
      app.useGlobalInterceptors(new ApiResponseInterceptor(app.get(Reflector)));
      await app.init();
      const httpServer = app.getHttpServer();
      try {
        const response = await request(httpServer)
          .get('/api/v1/messages/conversations/' + legacy + '/messages')
          .expect(200);
        const body = response.body as {
          data: { data: Array<{ createdAt: string }> };
        };
        expect(body.data.data[0].createdAt).toBe('2026-01-01T00:00:00.123456Z');
        writeFileSync(
          resolve('../.tmp/messaging-history-response.json'),
          JSON.stringify(response.body),
        );
        await request(httpServer)
          .patch('/api/v1/messages/conversations/' + legacy + '/read')
          .send({})
          .expect(400);
        await request(httpServer)
          .patch('/api/v1/messages/conversations/' + legacy + '/read')
          .send({ lastSeenMessageId: legacyMessages[1] })
          .expect(204);
        await request(httpServer)
          .get(
            '/api/v1/messages/conversations/' +
              legacy +
              '/messages?direction=newer',
          )
          .expect(400);
      } finally {
        await app.close();
      }
    });
    it('reuses application relationships and the matching searchable-profile query in their owners', async () => {
      await db.query(`
      CREATE TABLE worker_profiles(id uuid PRIMARY KEY, "userId" uuid UNIQUE REFERENCES users(id),
        title text NOT NULL, country text NOT NULL, city text NOT NULL, "createdAt" timestamptz DEFAULT now());
      CREATE TABLE machines(id uuid PRIMARY KEY);
      CREATE TABLE worker_machine_skills(id uuid PRIMARY KEY, "workerProfileId" uuid REFERENCES worker_profiles(id),
        "machineId" uuid REFERENCES machines(id), "experienceLevel" text NOT NULL, "yearsOfExperience" integer NOT NULL);
      CREATE TABLE jobs(id uuid PRIMARY KEY, "companyId" uuid REFERENCES companies(id), status text NOT NULL);
      CREATE TABLE job_applications(id uuid PRIMARY KEY, "jobId" uuid REFERENCES jobs(id),
        "workerProfileId" uuid REFERENCES worker_profiles(id), status text NOT NULL);
    `);
      const { WorkerProfileTypeormRepository } = requireBuild(
        resolve(
          'dist/features/worker-profiles/infrastructure/worker-profile.typeorm.repo',
        ),
      ) as typeof import('@/features/worker-profiles/infrastructure/worker-profile.typeorm.repo');
      const { JobApplicationTypeormRepository } = requireBuild(
        resolve(
          'dist/features/applications/infrastructure/job-application.typeorm.repo',
        ),
      ) as typeof import('@/features/applications/infrastructure/job-application.typeorm.repo');
      const profiles = new WorkerProfileTypeormRepository(
        db.getRepository('WorkerProfileOrmEntity'),
        db.getRepository('WorkerMachineSkillOrmEntity'),
      );
      const applications = new JobApplicationTypeormRepository(
        db.getRepository('JobApplicationOrmEntity'),
      );
      const profileId = randomUUID(),
        machineId = randomUUID(),
        jobId = randomUUID();
      expect(await profiles.isSearchableByUserId(candidate)).toBe(false);
      await db.query(
        "INSERT INTO worker_profiles(id,\"userId\",title,country,city) VALUES ($1,$2,'Technician','EG','Cairo')",
        [profileId, candidate],
      );
      expect(await profiles.isSearchableByUserId(candidate)).toBe(false);
      await db.query('INSERT INTO machines(id) VALUES ($1)', [machineId]);
      await db.query(
        'INSERT INTO worker_machine_skills(id,"workerProfileId","machineId","experienceLevel","yearsOfExperience") VALUES ($1,$2,$3,\'SKILLED\',3)',
        [randomUUID(), profileId, machineId],
      );
      expect(await profiles.isSearchableByUserId(candidate)).toBe(true);
      expect(
        (
          await profiles.findByCriteria({ machineId }, { page: 1, limit: 10 })
        ).data.map((row) => row.id),
      ).toContain(profileId);
      expect(await applications.hasCompanyApplication(company, candidate)).toBe(
        false,
      );
      await db.query(
        'INSERT INTO jobs(id,"companyId",status) VALUES ($1,$2,\'CLOSED\')',
        [jobId, company],
      );
      await db.query(
        'INSERT INTO job_applications(id,"jobId","workerProfileId",status) VALUES ($1,$2,$3,\'REJECTED\')',
        [randomUUID(), jobId, profileId],
      );
      expect(await applications.hasCompanyApplication(company, candidate)).toBe(
        true,
      );
      expect(
        await applications.hasCompanyApplication(randomUUID(), candidate),
      ).toBe(false);
    });

    it('uses indexed latest-message lookups with 50,000 additional messages and records representative plans', async () => {
      const benchmarkIds = await db.transaction(async (manager) => {
        const candidates = await manager.query<Array<{ id: string }>>(`
        INSERT INTO users(id,"firstName","lastName","userType")
        SELECT uuidv7(), 'Benchmark', n::text, 'CANDIDATE' FROM generate_series(1,100) n RETURNING id
      `);
        const conversations = await manager.query<
          Array<{ id: string; candidateId: string }>
        >(
          `
        INSERT INTO message_conversations(kind,"companyId","candidateId")
        SELECT 'COMPANY', $1, unnest($2::uuid[]) RETURNING id, "candidateId"
      `,
          [company, candidates.map((row) => row.id)],
        );
        await manager.query(
          `
        INSERT INTO messages("conversationId","senderId",body,"createdAt")
        SELECT c.id,c."candidateId",'Representative history',clock_timestamp() + n * interval '1 microsecond'
        FROM message_conversations c CROSS JOIN generate_series(1,500) n WHERE c.id=ANY($1::uuid[])
      `,
          [conversations.map((row) => row.id)],
        );
        await manager.query(
          `
        UPDATE message_conversations c SET "updatedAt" = latest.timestamp
        FROM (SELECT "conversationId",MAX("createdAt") AS timestamp FROM messages WHERE "conversationId"=ANY($1::uuid[]) GROUP BY "conversationId") latest
        WHERE c.id=latest."conversationId"
      `,
          [conversations.map((row) => row.id)],
        );
        return conversations.map((row) => row.id);
      });
      await db.query(
        'ANALYZE messages; ANALYZE message_conversations; ANALYZE users; ANALYZE company_members',
      );
      const repository = db.getRepository(MessageConversationOrmEntity);
      const measured = new MessageReadTypeormRepository(repository);
      const spy = jest.spyOn(repository, 'query');
      const list = await measured.findConversations(
        { userId: staff[1], companyId: company },
        { page: 1, limit: 20 },
      );
      const [pageSql, pageParams] = spy.mock.calls[1];
      spy.mockRestore();
      const ids = list.data.map((row) => row.id);
      const distinctSql = `SELECT DISTINCT ON ("conversationId") id, "conversationId"
      FROM messages WHERE "conversationId"=ANY($1::uuid[]) ORDER BY "conversationId","createdAt" DESC,id DESC`;
      const previous = await db.query<
        Array<{ id: string; conversationId: string }>
      >(distinctSql, [ids]);
      expect(previous.map((row) => row.id).sort()).toEqual(
        list.data.map((row) => row.latestMessage!.id).sort(),
      );
      const projectionPlan = await db.query<Array<{ 'QUERY PLAN': string }>>(
        'EXPLAIN (ANALYZE, BUFFERS) ' + pageSql,
        pageParams,
      );
      const distinctPlan = await db.query<Array<{ 'QUERY PLAN': string }>>(
        'EXPLAIN (ANALYZE, BUFFERS) ' + distinctSql,
        [ids],
      );
      expect(
        projectionPlan.some((row) =>
          row['QUERY PLAN'].includes('idx_messages_conversation_created'),
        ),
      ).toBe(true);
      const historyPlan = await db.query<Array<{ 'QUERY PLAN': string }>>(
        `
      EXPLAIN (ANALYZE, BUFFERS) SELECT id,body FROM messages WHERE "conversationId"=$1 ORDER BY "createdAt" DESC,id DESC LIMIT 50
    `,
        [benchmarkIds[0]],
      );
      expect(
        historyPlan.some((row) =>
          row['QUERY PLAN'].includes('idx_messages_conversation_created'),
        ),
      ).toBe(true);
      writeFileSync(
        resolve('../.tmp/messaging-performance.json'),
        JSON.stringify(
          {
            schema,
            addedConversations: 100,
            addedMessages: 50000,
            pageSize: 20,
            pagedProjection: projectionPlan.map((row) => row['QUERY PLAN']),
            previousDistinctLatest: distinctPlan.map(
              (row) => row['QUERY PLAN'],
            ),
            history: historyPlan.map((row) => row['QUERY PLAN']),
          },
          null,
          2,
        ),
      );
    });
  },
);
