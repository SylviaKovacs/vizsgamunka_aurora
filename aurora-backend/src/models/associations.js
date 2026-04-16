import User from './User.js';
import Staff from './Staff.js';
import Appointment from './Appointment.js';
import BlockedSlot from './BlockedSlot.js';
import Review from './Review.js';
import NewsletterSubscribe from './NewsletterSubscribe.js';
import AuditLog from './AuditLog.js';

let associationsApplied = false;

export const applyAssociations = () => {
  if (associationsApplied) return;

  User.hasOne(Staff, {
    foreignKey: 'userId',
    as: 'staffProfile',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });
  Staff.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });

  User.hasMany(Appointment, {
    foreignKey: 'userId',
    as: 'appointments',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });
  Appointment.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });

  Staff.hasMany(Appointment, {
    foreignKey: 'staffId',
    as: 'appointments',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });
  Appointment.belongsTo(Staff, {
    foreignKey: 'staffId',
    as: 'staff',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });

  Staff.hasMany(BlockedSlot, {
    foreignKey: 'staffId',
    as: 'blockedSlots',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });
  BlockedSlot.belongsTo(Staff, {
    foreignKey: 'staffId',
    as: 'staff',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  Appointment.hasOne(Review, {
    foreignKey: 'appointmentId',
    as: 'review',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });
  Review.belongsTo(Appointment, {
    foreignKey: 'appointmentId',
    as: 'appointment',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  User.hasMany(Review, {
    foreignKey: 'userId',
    as: 'reviews',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });
  Review.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });

  Staff.hasMany(Review, {
    foreignKey: 'staffId',
    as: 'reviews',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });
  Review.belongsTo(Staff, {
    foreignKey: 'staffId',
    as: 'staff',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });

  User.hasMany(NewsletterSubscribe, {
    foreignKey: 'userId',
    as: 'newsletterSubscriptions',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });
  NewsletterSubscribe.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });

  User.hasMany(AuditLog, {
    foreignKey: 'actorUserId',
    as: 'auditLogs',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });
  AuditLog.belongsTo(User, {
    foreignKey: 'actorUserId',
    as: 'actorUser',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });

  associationsApplied = true;
};
