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
                + "<div class='account-login'><button type='button'><span class='account-provider-icon' aria-hidden='true'>FR</span><span class='account-provider-label'><span class='account-login-with'></span><span>the-overlord.com</span></span></button>"
                + "<button type='button'><span class='account-provider-icon' aria-hidden='true'>EN</span><span class='account-provider-label'><span class='account-login-with'></span><span>the-overlord.net</span></span></button></div>"
                + "<button type='button' class='account-logout' disabled hidden></button></div>");

        account.find(".account-login-with").text(Account._i18n.loginWith);
        account.find(".account-login button").on("click", function() {
            alert("Not implemented yet");
        });
        account.find(".account-logout").text(Account._i18n.logout);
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
        Account.setUser(null);
        Account.updateConnectivity();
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
            .attr("title", user ? Account._i18n.account : Account._i18n.loginTooltip);
        account.find(".account-profile, .account-logout").prop("hidden", !user);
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
