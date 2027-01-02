Account = {
    _user: null,

    initialize: function()
    {
        var account = $(".header .account");
        account.html("<div class='account-overlay' hidden aria-hidden='true'></div>"
                + "<button type='button' class='account-toggle' aria-expanded='false' aria-controls='account-menu'>"
                + "<span class='account-picture'><span class='account-placeholder'></span><img hidden alt=''></span>"
                + "</button>"
                + "<div class='account-menu' id='account-menu' hidden>"
                + "<div class='account-profile' hidden><span class='account-picture'><span class='account-placeholder'></span><img hidden alt=''></span><strong></strong></div>"
                + "<ul class='account-actions'>"
                + "<li class='account-login'><button type='button' data-server='fr'><span class='account-provider-icon' aria-hidden='true'>FR</span><span class='account-provider-label'><span class='account-login-with'></span><span>the-overlord.com</span></span></button></li>"
                + "<li class='account-login'><button type='button' data-server='en'><span class='account-provider-icon' aria-hidden='true'>EN</span><span class='account-provider-label'><span class='account-login-with'></span><span>the-overlord.net</span></span></button></li>"
                + "<li class='account-logout-item' hidden><button type='button' class='account-logout'></button></li>"
                + "</ul></div>");

        account.find(".account-login-with").text(Account._i18n.loginWith);
        account.find(".account-login button").on("click", function() {
            Account.login($(this).data("server"));
        });
        account.find(".account-logout").text(Account._i18n.logout).on("click", Account.logout);
        account.find(".account-picture img").on("error", function() {
            $(this).prop("hidden", true).siblings(".account-placeholder").show();
        });
        account.find(".account-toggle").on("click", function() {
            var menu = account.find(".account-menu");
            var open = menu.prop("hidden");
            account.toggleClass("open", open);
            menu.prop("hidden", !open);
            account.find(".account-overlay").prop("hidden", !open);
            $(this).attr("aria-expanded", String(open));
        });
        account.find(".account-overlay").on("click", Account.close);
        $(document).on("click", function(e) {
            if (!account[0].contains(e.target))
            {
                Account.close();
            }
        }).on("keydown", function(e) {
            if (e.key === "Escape" && !account.find(".account-menu").prop("hidden"))
            {
                Account.close();
                account.find(".account-toggle").trigger("focus");
            }
        });
        $(window).on("online offline", Account.updateConnectivity);
        $(window).on("online", Account.refresh);
        // Coming back with the browser history may restore the page as it was
        $(window).on("pageshow", function(e) {
            if (e.originalEvent.persisted)
            {
                Account.refresh();
            }
        });
        Account.setUser(null);
        Account.updateConnectivity();
        Account.refresh();
    },

    refresh: function()
    {
        if (!navigator.onLine)
        {
            return;
        }
        $.getJSON("../api/login/me.php").done(function(response) {
            Account.setUser(response.user || null);
            if (response.loginError)
            {
                About.errorToast(Account._i18n.loginError + "\n(" + response.loginError + ")");
            }
        });
    },

    login: function(server)
    {
        var path = window.location.pathname.split("/");
        var application = path[path.length - 2];
        window.location.assign("../api/login/login.php?server=" + server
                + "&app=" + encodeURIComponent(application)
                + "&hash=" + encodeURIComponent(window.location.hash.substring(1)));
    },

    logout: function()
    {
        $.post("../api/login/logout.php").done(function() {
            Account.setUser(null);
        });
    },

    close: function()
    {
        var account = $(".header .account");
        account.removeClass("open");
        account.find(".account-menu").prop("hidden", true);
        account.find(".account-overlay").prop("hidden", true);
        account.find(".account-toggle").attr("aria-expanded", "false");
    },

    setUser: function(user)
    {
        Account._user = user;
        var account = $(".header .account");
        account.find(".account-toggle")
            .attr("aria-label", user ? Account._i18n.account : Account._i18n.login)
            .attr("title", user ? Account._i18n.loggedInTooltip.replace("{name}", function() { return user.name; }) : Account._i18n.loginTooltip);
        account.find(".account-profile, .account-logout-item").prop("hidden", !user);
        account.find(".account-login").prop("hidden", !!user);
        account.find(".account-profile strong").text(user ? user.name : "");
        var images = account.find(".account-picture img");
        images.prop("hidden", true).removeAttr("src").siblings(".account-placeholder").show();
        if (user && user.avatarUrl)
        {
            images.attr("src", user.avatarUrl).prop("hidden", false).siblings(".account-placeholder").hide();
        }
        Account.close();
    },

    updateConnectivity: function()
    {
        $(".header .account").prop("hidden", !navigator.onLine);
        if (!navigator.onLine)
        {
            Account.close();
        }
        Nav.updateTitle();
    }
};
