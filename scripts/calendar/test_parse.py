import unittest
from datetime import date

from parse import find_dates, find_distances, goal_for, strip_html


class ParseTests(unittest.TestCase):
    def test_dates(self):
        self.assertEqual(find_dates("Rendez-vous le 13 décembre 2026 à Nabeul"), [date(2026, 12, 13)])
        self.assertEqual(find_dates("le 1er août 2027 et le 31 février 2027"), [date(2027, 8, 1)])
        self.assertEqual(find_dates("sans année : 13 décembre"), [])

    def test_distances(self):
        self.assertEqual(find_distances("21 km / 25 DT, 5km, 2,5 km, 1000 km"), [2.5, 5, 21])

    def test_goal(self):
        self.assertEqual([goal_for(k) for k in (3, 5, 10, 21, 42, 80)], [None, "5k", "10k", "21k", "42k", "ultra"])

    def test_strip(self):
        self.assertEqual(strip_html("<p>L&#8217;été&nbsp;<b>2026</b></p>"), "L’été 2026")


if __name__ == "__main__":
    unittest.main()
