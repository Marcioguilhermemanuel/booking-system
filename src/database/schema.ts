import { pgTable, serial, varchar, timestamp, text, pgEnum } from 'drizzle-orm/pg-core';


export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});


export const resourceTypeEnum = pgEnum('resource_type', [
  'room',        
  'car',         
  'field',       
  'equipment',   
  'office',      
]);


export const resources = pgTable('resources', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  type: resourceTypeEnum('type').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});


export const bookingStatusEnum = pgEnum('booking_status', [
  'confirmed',   
  'cancelled',   
]);


export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  
  userId: serial('user_id').notNull().references(() => users.id),
  
  resourceId: serial('resource_id').notNull().references(() => resources.id),
  
  startTime: timestamp('start_time', { mode: 'date' }).notNull(),
  endTime: timestamp('end_time', { mode: 'date' }).notNull(),
  
  
  status: bookingStatusEnum('status').notNull().default('confirmed'),
  
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});


export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Resource = typeof resources.$inferSelect;
export type NewResource = typeof resources.$inferInsert;

export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;