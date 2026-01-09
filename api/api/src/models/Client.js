import { query } from '../db.js';

export const findAll = async (filters = {}) => {
  let sql = 'SELECT * FROM clients WHERE 1=1';
  const params = [];
  let paramIndex = 1;

  if (filters.search) {
    sql += ` AND (name ILIKE $${paramIndex} OR document ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`;
    params.push(`%${filters.search}%`);
    paramIndex++;
  }

  sql += ' ORDER BY created_at DESC';

  if (filters.limit) {
    sql += ` LIMIT $${paramIndex++}`;
    params.push(filters.limit);
  }

  if (filters.offset) {
    sql += ` OFFSET $${paramIndex++}`;
    params.push(filters.offset);
  }

  const result = await query(sql, params);
  return result.rows;
};

export const findById = async (id) => {
  const sql = 'SELECT * FROM clients WHERE id = $1';
  const result = await query(sql, [id]);
  return result.rows[0] || null;
};

export const create = async (data) => {
  const sql = `
    INSERT INTO clients (name, document, email, phone, address, notes, created_at, updated_at)
    VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    RETURNING *
  `;
  const params = [
    data.name,
    data.document || null,
    data.email || null,
    data.phone || null,
    data.address || null,
    data.notes || null,
  ];
  const result = await query(sql, params);
  return result.rows[0];
};

export const update = async (id, data) => {
  const updates = [];
  const params = [];
  let paramIndex = 1;

  if (data.name !== undefined) {
    updates.push(`name = $${paramIndex++}`);
    params.push(data.name);
  }
  if (data.document !== undefined) {
    updates.push(`document = $${paramIndex++}`);
    params.push(data.document);
  }
  if (data.email !== undefined) {
    updates.push(`email = $${paramIndex++}`);
    params.push(data.email);
  }
  if (data.phone !== undefined) {
    updates.push(`phone = $${paramIndex++}`);
    params.push(data.phone);
  }
  if (data.address !== undefined) {
    updates.push(`address = $${paramIndex++}`);
    params.push(data.address);
  }
  if (data.notes !== undefined) {
    updates.push(`notes = $${paramIndex++}`);
    params.push(data.notes);
  }

  if (updates.length === 0) {
    return findById(id);
  }

  updates.push(`updated_at = CURRENT_TIMESTAMP`);
  params.push(id);

  const sql = `
    UPDATE clients 
    SET ${updates.join(', ')}
    WHERE id = $${paramIndex}
    RETURNING *
  `;
  const result = await query(sql, params);
  return result.rows[0] || null;
};

export const remove = async (id) => {
  const sql = 'DELETE FROM clients WHERE id = $1 RETURNING id';
  const result = await query(sql, [id]);
  return result.rows[0] || null;
};

export const count = async (filters = {}) => {
  let sql = 'SELECT COUNT(*) as total FROM clients WHERE 1=1';
  const params = [];
  let paramIndex = 1;

  if (filters.search) {
    sql += ` AND (name ILIKE $${paramIndex} OR document ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`;
    params.push(`%${filters.search}%`);
  }

  const result = await query(sql, params);
  return parseInt(result.rows[0].total, 10);
};

