const test = require('node:test');
const assert = require('node:assert/strict');
const Room = require('../src/models/room');

test('Room model stores the new room fields', () => {
  const room = new Room({
      room_code: 'P101',
      room_type: 'Phòng 2 người',
      amenities: 'Wifi, máy lạnh',
      price: 5000000,
      status: 'Trống'
  });

    assert.equal(room.room_code, 'P101');
    assert.equal(room.room_type, 'Phòng 2 người');
    assert.equal(room.amenities, 'Wifi, máy lạnh');
    assert.equal(room.price, 5000000);
    assert.equal(room.status, 'Trống');
});
