import { bijuWorkService } from "./biju-work.service.js";

export const bijuWorkController = {
  async list(req, res) {
    const result = await bijuWorkService.list(req.validatedQuery ?? req.query);
    res.json({ success: true, data: result.records, meta: result.meta });
  },
  async create(req, res) {
    const record = await bijuWorkService.create(req.body);
    res.status(201).json({ success: true, message: "Work item created successfully", data: record });
  },
  async update(req, res) {
    const record = await bijuWorkService.update(req.params.id, req.body);
    res.json({ success: true, message: "Work item updated successfully", data: record });
  },
};
