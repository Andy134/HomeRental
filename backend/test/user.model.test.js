const test = require('node:test');
const assert = require('node:assert/strict');
const User = require('../src/models/user');

test('User model stores the new rental fields', () => {
  const user = new User({
    username: 'tenant1',
    password: 'secret',
    full_name: 'Nguyen Van A',
    cccd: '123456789012',
    phone: '0901234567',
    license_plate: '29A-12345',
    deposit_amount: 5000000,
    start_date: '2026-07-01',
    end_date: '2026-12-31',
    status: 'active',
    documents: 'CCCD, Hợp đồng',
    notes: 'Đã thanh toán cọc'
  });

  assert.equal(user.full_name, 'Nguyen Van A');
  assert.equal(user.cccd, '123456789012');
  assert.equal(user.phone, '0901234567');
  assert.equal(user.license_plate, '29A-12345');
  assert.equal(user.deposit_amount, 5000000);
  assert.equal(user.start_date, '2026-07-01');
  assert.equal(user.end_date, '2026-12-31');
  assert.equal(user.status, 'active');
  assert.equal(user.documents, 'CCCD, Hợp đồng');
  assert.equal(user.notes, 'Đã thanh toán cọc');
});
