app.post("/api/classrooms/:id/leave", authMiddleware, async (req, res) => {
  const db = readDb();
  const roomId = String(req.params.id);
  const room = db.classrooms.find((c) => String(c.id) === roomId);
  if (!room) {
    return res.status(404).json({ message: "Classroom tidak ditemukan." });
  }

  const uname = String(req.user.username || "").toLowerCase();
  if (String(room.ownerUsername || "").toLowerCase() === uname) {
    return res.status(400).json({
      message: "Owner tidak bisa keluar dari kelas sendiri. Gunakan Hapus Kelas.",
    });
  }

  room.members = (room.members || []).filter((m) => String(m).toLowerCase() !== uname);
  db.tasks.forEach((t) => {
    if (String(t.classroomId) === roomId) {
      t.sharedWith = (t.sharedWith || []).filter((u) => String(u).toLowerCase() !== uname);
      if (t.memberLocations && t.memberLocations[uname]) {
        delete t.memberLocations[uname];
      }
    }
  });

  await writeDb(db);
  return res.json({ message: `Anda keluar dari classroom "${room.name}".` });
});
