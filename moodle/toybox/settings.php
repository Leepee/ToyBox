<?php
// This file is part of Moodle - https://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <https://www.gnu.org/licenses/>.

/**
 * Site settings for ToyBox.
 *
 * @package    mod_toybox
 * @copyright  2026 Lee Davison and Southampton Solent University
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

if ($ADMIN->fulltree) {
    // The credit required by the licence (GPL v3 section 7(b)): see NOTICE.md.
    $settings->add(new admin_setting_heading('mod_toybox/about', '', get_string('credit', 'toybox')));

    $settings->add(new admin_setting_configselect(
        'mod_toybox/theme',
        get_string('theme', 'toybox'),
        get_string('theme_desc', 'toybox'),
        'auto',
        [
            'auto' => get_string('theme_auto', 'toybox'),
            'solent' => get_string('theme_solent', 'toybox'),
            'toybox' => get_string('theme_toybox', 'toybox'),
        ]
    ));

    $settings->add(new admin_setting_heading('mod_toybox/limits', get_string('settings_limits', 'toybox'), ''));
    $settings->add(new admin_setting_configcheckbox(
        'mod_toybox/bundledonly',
        get_string('bundledonly', 'toybox'),
        get_string('bundledonly_desc', 'toybox'),
        0
    ));
    $settings->add(new admin_setting_configtext(
        'mod_toybox/maxtoys',
        get_string('maxtoys', 'toybox'),
        get_string('maxtoys_desc', 'toybox'),
        50,
        PARAM_INT
    ));
    $settings->add(new admin_setting_configtext(
        'mod_toybox/maxtoysize',
        get_string('maxtoysize', 'toybox'),
        get_string('maxtoysize_desc', 'toybox'),
        1024,
        PARAM_INT
    ));
    $settings->add(new admin_setting_configselect(
        'mod_toybox/maxvideobytes',
        get_string('maxvideobytes', 'toybox'),
        get_string('maxvideobytes_desc', 'toybox'),
        0,
        get_max_upload_sizes($CFG->maxbytes)
    ));
    $settings->add(new admin_setting_configtextarea(
        'mod_toybox/videohosts',
        get_string('videohosts', 'toybox'),
        get_string('videohosts_desc', 'toybox'),
        '',
        PARAM_TEXT
    ));
}
