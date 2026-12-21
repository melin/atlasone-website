import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import archive


class ArchiveTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.destination = self.root/'1.0.0'
        self.previous = {}
        self.tags = ['manual-source/v1.0.0']
        for key, value in [('ROOT', self.root), ('git', self.git), ('build', self.build)]:
            change = patch.object(archive,key,value)
            change.start()
            self.addCleanup(change.stop)
        env = patch.dict(archive.os.environ, FREEZE_TAG='')
        env.start()
        self.addCleanup(env.stop)

    def git(self, op, *args):
        return {'tag':'\n'.join(self.tags), 'ls-tree':'index.json',
                'show':json.dumps(self.previous), 'rev-parse':'a'*40,
                'for-each-ref':'AtlasOne v1.0.0 123456789abc'}[op]

    def build(self, ref, folder, version):
        folder.mkdir()
        (folder/'index.html').write_text('before')

    def test_restore_and_detect_tampering(self):
        archive.assemble()
        self.previous = json.loads((self.root/'index.json').read_text())
        with self.assertRaisesRegex(ValueError,'静态标签缺失'):
            archive.assemble()
        self.tags.append('manual-frozen/v1.0.0')
        with patch.object(archive,'extract'), patch.object(archive,'build') as rebuild:
            archive.assemble()
            rebuild.assert_not_called()
            (self.destination/'index.html').write_text('after')
            with self.assertRaisesRegex(ValueError,'摘要'):
                archive.assemble()
        self.tags.clear()
        with self.assertRaisesRegex(ValueError,'历史来源丢失'):
            archive.assemble()

    def test_requested_tag_must_exist(self):
        with patch.dict(archive.os.environ,FREEZE_TAG='v1.0.1'):
            with self.assertRaisesRegex(ValueError,'源标签尚未同步'):
                archive.assemble()


if __name__=='__main__':
    unittest.main()
