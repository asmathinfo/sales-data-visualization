const dns = require('dns');
const mongoose = require('mongoose');

// Some local/router DNS resolvers don't answer SRV queries over UDP, which
// breaks mongodb+srv:// lookups. Use public DNS servers for Node's resolver.
dns.setServers(['8.8.8.8', '1.1.1.1']);

async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sales_data_viz';
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}

module.exports = connectDB;
