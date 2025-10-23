import { Column, DataType, Model, Table } from "sequelize-typescript";

interface IBotCreateAttr {
  telegram_id: number;
  full_name: string;
  phone_number?: string;
  certificate_serial?: string;
  hatim_count?: number;
  last_state?: string;
}

@Table({ tableName: "bot" })
export class Bot extends Model<Bot, IBotCreateAttr> {
  @Column({
    type: DataType.BIGINT,
    unique: true,
  })
  declare telegram_id: number;

  @Column({
    type: DataType.STRING(100),
  })
  declare full_name: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: true,
  })
  declare phone_number: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: true,
  })
  declare certificate_serial: string;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0,
  })
  declare hatim_count: number;

  @Column({
    type: DataType.STRING(30),
    defaultValue: "start",
  })
  declare last_state: string;
}
