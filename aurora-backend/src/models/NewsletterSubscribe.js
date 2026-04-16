
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const NewsletterSubscribe = sequelize.define('NewsletterSubscribe', {
  email: { type: DataTypes.STRING, allowNull: false, validate: { isEmail: true } },
  subscribedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id'
    },
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  }
}, {
  timestamps: false
});

export default NewsletterSubscribe;
