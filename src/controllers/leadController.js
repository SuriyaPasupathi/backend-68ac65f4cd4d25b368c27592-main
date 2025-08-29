import db from '../config/db.js';
import crypto from 'crypto';

const companySizeEnum = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1001+'];

// POST /api/v1/leads
export const createLead = (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, companyName, companySize, address } = req.body;

    if (!firstName || !lastName || !email || !phone || !companyName || !companySize) {
      return res.status(400).json({ code: 400, message: 'All fields except address are required.' });
    }

    if (!companySizeEnum.includes(companySize)) {
        return res.status(400).json({ code: 400, message: `Invalid company size. Must be one of: ${companySizeEnum.join(', ')}` });
    }

    const id = crypto.randomUUID();
    const sql = `INSERT INTO leads (id, firstName, lastName, email, phone, companyName, companySize, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    const params = [id, firstName, lastName, email, phone, companyName, companySize, address];

    db.run(sql, params, function (err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ code: 400, message: 'Email address already exists.' });
        }
        return next(err);
      }
      
      db.get("SELECT * FROM leads WHERE id = ?", [id], (err, row) => {
        if (err) {
            return next(err);
        }
        res.status(201).json(row);
      });
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/leads
export const listLeads = (req, res, next) => {
  try {
    const { email, companyName } = req.query;
    let sql = "SELECT * FROM leads";
    const params = [];
    const conditions = [];

    if (email) {
      conditions.push("email LIKE ?");
      params.push(`%${email}%`);
    }
    if (companyName) {
      conditions.push("companyName LIKE ?");
      params.push(`%${companyName}%`);
    }

    if (conditions.length > 0) {
      sql += " WHERE " + conditions.join(" AND ");
    }
    
    sql += " ORDER BY createdAt DESC";

    db.all(sql, params, (err, rows) => {
      if (err) {
        return next(err);
      }
      res.status(200).json(rows);
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/leads/:id
export const getLeadById = (req, res, next) => {
  try {
    const { id } = req.params;
    const sql = "SELECT * FROM leads WHERE id = ?";
    
    db.get(sql, [id], (err, row) => {
      if (err) {
        return next(err);
      }
      if (!row) {
        return res.status(404).json({ code: 404, message: 'Lead not found.' });
      }
      res.status(200).json(row);
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/v1/leads/:id
export const updateLead = (req, res, next) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, email, phone, companyName, companySize, address } = req.body;

    if (!firstName || !lastName || !email || !phone || !companyName || !companySize) {
      return res.status(400).json({ code: 400, message: 'All fields except address are required.' });
    }

    if (!companySizeEnum.includes(companySize)) {
        return res.status(400).json({ code: 400, message: `Invalid company size. Must be one of: ${companySizeEnum.join(', ')}` });
    }

    const sql = `
      UPDATE leads SET 
        firstName = ?, 
        lastName = ?, 
        email = ?, 
        phone = ?, 
        companyName = ?, 
        companySize = ?,
        address = ?
      WHERE id = ?
    `;
    const params = [firstName, lastName, email, phone, companyName, companySize, address, id];

    db.run(sql, params, function (err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ code: 400, message: 'Email address already exists.' });
        }
        return next(err);
      }
      if (this.changes === 0) {
        return res.status(404).json({ code: 404, message: 'Lead not found.' });
      }
      
      db.get("SELECT * FROM leads WHERE id = ?", [id], (err, row) => {
        if (err) {
            return next(err);
        }
        res.status(200).json(row);
      });
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/v1/leads/:id
export const deleteLead = (req, res, next) => {
  try {
    const { id } = req.params;
    const sql = "DELETE FROM leads WHERE id = ?";
    
    db.run(sql, [id], function (err) {
      if (err) {
        return next(err);
      }
      if (this.changes === 0) {
        return res.status(404).json({ code: 404, message: 'Lead not found.' });
      }
      res.status(204).send();
    });
  } catch (error) {
    next(error);
  }
};