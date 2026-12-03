import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import studentRoutes from './studentRoutes.js'

const app = express()

import 'dotenv/config'
const port = process.env.PORT || 3000

app.use(helmet())
app.use(cors({
    origin: "http://localhost:3000"
}))
app.use(express.json())

app.get('/', (req, res) => {
  res.send('Hello World!')
})
app.get('/about',(req,res) => {
    res.send('about page')
})

app.use('/students', studentRoutes);


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

