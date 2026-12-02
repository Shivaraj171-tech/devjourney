from grabby.foam_box import foam_line


def test_a_whole_number_gives_the_foam():
    line = foam_line("15", 2000)
    assert line == "Foam: 300 g", f"15% of 2000 g is 300 g, so expected 'Foam: 300 g', got {line!r}"


def test_spaces_around_the_number_are_fine():
    line = foam_line(" 20 ", 2000)
    assert line == "Foam: 400 g", f"int() ignores spaces at the ends, so ' 20 ' is 20%: expected 'Foam: 400 g', got {line!r}"


def test_a_word_gets_the_friendly_message():
    line = foam_line("ten", 2000)
    expected = 'Foam: please type a whole number, like 15 (you typed "ten")'
    assert line == expected, f"the operator typed 'ten': tell them how to fix it.\nexpected {expected!r}\ngot      {line!r}"


def test_a_percent_sign_gets_the_friendly_message():
    line = foam_line("15%", 2000)
    expected = 'Foam: please type a whole number, like 15 (you typed "15%")'
    assert line == expected, f"expected {expected!r}, got {line!r}"


def test_an_empty_box_gets_the_friendly_message():
    line = foam_line("", 2000)
    expected = 'Foam: please type a whole number, like 15 (you typed "")'
    assert line == expected, f"an empty foam box isn't a number either: expected {expected!r}, got {line!r}"


def test_a_bug_in_our_code_is_not_hidden():
    try:
        line = foam_line("15", None)
    except TypeError:
        return  # good: our own mistake crashed loudly, so it reaches the logs
    assert False, (
        f"foam_line('15', None) returned {line!r}. A missing box weight is a bug in OUR code, "
        "and it should crash with a TypeError instead of being hidden. "
        "Only catch the ValueError that int() raises for a bad foam box."
    )
