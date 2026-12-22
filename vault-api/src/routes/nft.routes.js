import express from 'express'
import {
  getAllNFTs,
  validate,
  createNFT,
  updateNFT,
  deleteNFT,
  getNFTById,
} from '../controllers/nft.controller.js'

const router = express.Router()
router.param('id', (req, res, next, id) =>
  /^[a-f0-9]{24}$/i.test(id) ? next() : res.sendStatus(400),
)

router.get('/', getAllNFTs)
router.get('/:id', getNFTById)
router.post('/', validate, createNFT)
router.put('/:id', validate, updateNFT)
router.delete('/:id', deleteNFT)

export default router
