/* Thin adapter that gives the app a tiny document-store API on top of Firebase Firestore. */
(function () {
  function wrapDoc(snap) {
    return { id: snap.id, exists: snap.exists, data: function () { return snap.data(); }, metadata: snap.metadata };
  }
  window.SantaDB = {
    open: function () {
      var cfg = window.FIREBASE_CONFIG;
      if (!cfg || !cfg.projectId || /YOUR_/.test(cfg.apiKey || "") || typeof firebase === "undefined") throw new Error("NOT_CONFIGURED");
      var app = firebase.apps.length ? firebase.app() : firebase.initializeApp(cfg);
      var fs = firebase.firestore(app);
      function doc(path) {
        var ref = fs.doc(path);
        return {
          path: path,
          get: function () { return ref.get().then(wrapDoc); },
          set: function (d) { try { return ref.set(d); } catch (e) { return Promise.reject(e); } },
          update: function (d) { try { return ref.update(d); } catch (e) { return Promise.reject(e); } },
          delete: function () { return ref.delete(); },
          acquire: function (o) {
            return fs.runTransaction(function (tx) {
              return tx.get(ref).then(function (s) {
                var now = Date.now(), l = s.exists && s.data().lease;
                if (l && l.expires > now && l.holder !== o.holder) return { acquired: false };
                tx.set(ref, { lease: { holder: o.holder, expires: now + (o.ttlMs || 30000) } }, { merge: true });
                return { acquired: true };
              });
            });
          },
          onSnapshot: function (next, err) { return ref.onSnapshot(function (s) { next(wrapDoc(s)); }, err); }
        };
      }
      function collection(path) {
        var ref = fs.collection(path);
        return {
          path: path,
          doc: function (id) { return doc(path + "/" + id); },
          onSnapshot: function (next, err) {
            return ref.onSnapshot(function (q) {
              next({ docs: q.docs.map(wrapDoc), size: q.size, metadata: q.metadata });
            }, err);
          }
        };
      }
      return { doc: doc, collection: collection };
    }
  };
})();
