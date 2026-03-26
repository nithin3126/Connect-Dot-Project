const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const AWS = require('aws-sdk');

const app = express();
app.use(express.json());

mongoose.connect('mongodb://mongo:27017/test');

const Metadata = mongoose.model('Metadata', {
  title: String,
  description: String,
  filePath: String
});

const s3 = new AWS.S3({
  endpoint: 'http://minio:9000',
  accessKeyId: 'admin',
  secretAccessKey: 'password123',
  s3ForcePathStyle: true,
  signatureVersion: 'v4'
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/metadata', async (req, res) => {
  const data = new Metadata(req.body);
  await data.save();
  res.json({ message: 'Saved' });
});

app.get('/api/metadata', async (req, res) => {
  const data = await Metadata.find();
  res.json(data);
});

const upload = multer({ storage: multer.memoryStorage() });

app.post('/api/upload-file', upload.single('file'), async (req, res) => {
  await s3.upload({
    Bucket: 'files',
    Key: req.file.originalname,
    Body: req.file.buffer
  }).promise();

  res.json({ message: 'Uploaded' });
});

app.get('/api/get-file', async (req, res) => {
  const file = await s3.getObject({
    Bucket: 'files',
    Key: req.query.name
  }).promise();

  res.send(file.Body);
});

app.listen(5000, () => console.log("Server running"));

