sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, MessageBox, MessageToast) {
    "use strict";

    return Controller.extend(
        "com.smod.ux.quizese.appui.controller.Question", {

        onInit: function () {
            this.getOwnerComponent()
                .getRouter()
                .getRoute("RouteQuestion")
                .attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function () {
            var oModel = this.getOwnerComponent().getModel("quiz");

            if (!oModel ||
                !oModel.getProperty("/questions").length ||
                oModel.getProperty("/finished")) {
                this.getOwnerComponent()
                    .getRouter()
                    .navTo("RouteMain", {}, true);
                return;
            }

            this._showQuestion();
        },

        _showQuestion: function () {
            var oModel = this.getOwnerComponent().getModel("quiz");
            var aQuestions = oModel.getProperty("/questions");
            var iIndex = oModel.getProperty("/currentIndex");

            oModel.setProperty("/current", aQuestions[iIndex]);

            oModel.setProperty(
                "/progress",
                Math.round(((iIndex + 1) / aQuestions.length) * 100)
            );

            oModel.setProperty(
                "/progressText",
                (iIndex + 1) + " / " + aQuestions.length
            );
        },

        onAnswer: function (oEvent) {
            var oModel = this.getOwnerComponent().getModel("quiz");

            if (oModel.getProperty("/finished")) {
                return;
            }

            var aQuestions = oModel.getProperty("/questions");
            var iIndex = oModel.getProperty("/currentIndex");
            var iScore = oModel.getProperty("/score");
            var oQuestion = aQuestions[iIndex];

            var sSelected = oEvent.getSource().data("answer");

            var sCorrect = String(oQuestion.Crrct || "")
                .trim()
                .toUpperCase();

            if (["A", "B", "C", "D"].indexOf(sCorrect) === -1) {
                MessageBox.error("Doğru cevap backend tarafından gönderilmedi.");
                return;
            }

            var bCorrect = sSelected === sCorrect;

            if (bCorrect) {
                iScore += Number(oQuestion.Poits || 0);
                MessageToast.show("Doğru cevap!");
            } else {
                MessageToast.show("Yanlış cevap!");
            }

            var aAnswers = oModel.getProperty("/answers").slice();

            aAnswers.push({
                questionId: oQuestion.Qustid,
                selected: sSelected,
                correct: bCorrect
            });

            oModel.setProperty("/answers", aAnswers);
            oModel.setProperty("/score", iScore);

            if (iIndex + 1 >= aQuestions.length) {
                oModel.setProperty("/finished", true);

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("RouteResult", {}, true);

                return;
            }

            oModel.setProperty("/currentIndex", iIndex + 1);

            this._showQuestion();
        },

        onExit: function () {
            var that = this;

            MessageBox.confirm(
                "Yarışmadan çıkmak istediğinize emin misiniz? Puanınız kaydedilmeyecek.",
                {
                    onClose: function (sAction) {
                        if (sAction === MessageBox.Action.OK) {
                            that.getOwnerComponent()
                                .getModel("quiz")
                                .setProperty("/questions", []);

                            that.getOwnerComponent()
                                .getRouter()
                                .navTo("RouteMain", {}, true);
                        }
                    }
                }
            );
        }
    });
});