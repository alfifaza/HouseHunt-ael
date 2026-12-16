const mongoose = require('mongoose');
const Message = require('../models/MessageSchema');
const Property = require('../models/PropertySchema');
const Booking = require('../models/BookingSchema');

exports.getConversation = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const { bookingId, renterId: requestedRenterId } = req.query;
    if (!mongoose.Types.ObjectId.isValid(propertyId)) return res.status(400).json({ success:false, message:'Invalid property' });
    const property = await Property.findById(propertyId);
    if (!property) return res.status(404).json({ success:false, message:'Property not found' });
    const me = String(req.user.id), owner = String(property.ownerId);
    let renterId = me === owner ? null : me;
    if (bookingId) {
      const booking = await Booking.findById(bookingId);
      if (!booking || String(booking.propertyId) !== String(property._id) || ![me, owner].includes(me) || (me !== owner && String(booking.userId) !== me)) return res.status(403).json({success:false,message:'Conversation access denied'});
      renterId = String(booking.userId);
    }
    if (me !== owner && !renterId) return res.status(403).json({success:false,message:'Conversation access denied'});
    const otherParty = bookingId && renterId ? renterId : (me === owner ? requestedRenterId : owner);
    if (me === owner && !bookingId && requestedRenterId) {
      const hasConversation = await Message.exists({ propertyId: property._id, bookingId: null, $or: [{ senderId: me, receiverId: requestedRenterId }, { senderId: requestedRenterId, receiverId: me }] });
      if (!hasConversation) return res.status(403).json({ success:false, message:'Conversation not found.' });
    }
    const participants = otherParty ? [me, otherParty] : [me, owner];
    const filter = { propertyId: property._id, senderId: { $in: participants }, receiverId: { $in: participants } };
    if (bookingId) filter.bookingId = bookingId; else filter.bookingId = null;
    const messages = await Message.find(filter).populate('senderId','name type').sort({createdAt:1});
    res.json({success:true,messages,ownerId:owner});
  } catch(e) { console.error(e); res.status(500).json({success:false,message:'Failed to load conversation'}); }
};

exports.sendMessage = async (req,res) => {
  try {
    const { propertyId } = req.params; const { body, bookingId, renterId } = req.body;
    if (!body || typeof body !== 'string' || !body.trim() || body.trim().length > 2000) return res.status(400).json({success:false,message:'Message must be 1–2000 characters'});
    const property = await Property.findById(propertyId);
    if (!property || property.approvalStatus !== 'approved') return res.status(404).json({success:false,message:'Property not found'});
    const sender = String(req.user.id), owner = String(property.ownerId);
    if (sender !== owner && req.user.type !== 'renter') return res.status(403).json({success:false,message:'Only renters can contact an owner'});
    let receiver = owner;
    if (bookingId) {
      const booking = await Booking.findById(bookingId);
      if (!booking || String(booking.propertyId) !== String(property._id) || ![String(booking.userId),owner].includes(sender)) return res.status(403).json({success:false,message:'Booking conversation access denied'});
      receiver = sender === owner ? String(booking.userId) : owner;
    } else if (sender === owner) {
      if (!renterId || !(await Message.exists({ propertyId: property._id, bookingId: null, $or: [{ senderId: renterId, receiverId: owner }, { senderId: owner, receiverId: renterId }] }))) return res.status(403).json({success:false,message:'Renter conversation not found.'});
      receiver = String(renterId);
    }
    const message = await Message.create({propertyId,bookingId:bookingId || null,senderId:sender,receiverId:receiver,body:body.trim()});
    await message.populate('senderId','name type');
    res.status(201).json({success:true,message});
  } catch(e) { console.error(e); res.status(500).json({success:false,message:'Failed to send message'}); }
};

exports.getOwnerConversations = async (req,res) => {
  try {
    const bookings = await Booking.find({ownerId:req.user.id}).populate('propertyId','propertyTitle').populate('userId','name');
    const standaloneMessages = await Message.find({ bookingId: null, $or: [{ receiverId: req.user.id }, { senderId: req.user.id }] }).populate('propertyId','propertyTitle').populate('senderId','name').populate('receiverId','name').sort({ createdAt: -1 });
    const seen = new Set();
    const standalone = standaloneMessages.filter((message) => {
      const renter = String(message.senderId?._id) === String(req.user.id) ? message.receiverId : message.senderId;
      const key = `${message.propertyId?._id}:${renter?._id}`;
      if (!renter || seen.has(key)) return false;
      seen.add(key); message.renter = renter; return true;
    });
    res.json({success:true,bookings,standalone});
  } catch(e) { res.status(500).json({success:false,message:'Failed to load renter conversations'}); }
};
